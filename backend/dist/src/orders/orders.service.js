"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let OrdersService = class OrdersService {
    constructor(prisma) {
        this.prisma = prisma;
        this.statusTransitions = {
            NEW: ['PENDING', 'CANCELLED'],
            PENDING: ['IN_PROGRESS', 'CANCELLED'],
            IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
            COMPLETED: [],
            CANCELLED: [],
        };
    }
    async create(createOrderDto) {
        const newStatus = await this.prisma.orderStatus.findUnique({ where: { code: 'NEW' } });
        let repairPrice = 0;
        if (createOrderDto.categoryId) {
            const category = await this.prisma.furnitureCategory.findUnique({
                where: { id: Number(createOrderDto.categoryId) },
            });
            if (category)
                repairPrice = Number(category.basePrice);
        }
        let pickupAddress = createOrderDto.pickupAddress;
        if (!pickupAddress) {
            const client = await this.prisma.user.findUnique({
                where: { id: Number(createOrderDto.clientId) },
            });
            pickupAddress = client?.address || '';
        }
        const order = await this.prisma.order.create({
            data: {
                clientId: Number(createOrderDto.clientId),
                furnitureType: createOrderDto.furnitureType,
                defectDesc: createOrderDto.defectDesc,
                categoryId: createOrderDto.categoryId ? Number(createOrderDto.categoryId) : null,
                pickupAddress: pickupAddress,
                deliveryAddress: createOrderDto.deliveryAddress || pickupAddress,
                selfDelivery: createOrderDto.selfDelivery === true || createOrderDto.selfDelivery === 'true',
                repairPrice: repairPrice,
                totalCost: repairPrice,
                desiredDate: createOrderDto.desiredDate ? new Date(createOrderDto.desiredDate) : null,
                statusId: newStatus.id,
            },
        });
        await this.prisma.statusHistory.create({
            data: { orderId: order.id, statusId: newStatus.id },
        });
        return this.findOne(order.id);
    }
    async findAll(filters) {
        const where = {};
        if (filters.statusId)
            where.statusId = parseInt(filters.statusId);
        if (filters.clientId)
            where.clientId = parseInt(filters.clientId);
        if (filters.active === 'true' || filters.active === true) {
            where.status = { code: { in: ['NEW', 'PENDING', 'IN_PROGRESS'] } };
        }
        else if (filters.history === 'true' || filters.history === true) {
            where.status = { code: { in: ['COMPLETED', 'CANCELLED'] } };
        }
        if (filters.masterId && filters.scope !== 'all') {
            where.masterId = parseInt(filters.masterId);
        }
        return this.prisma.order.findMany({
            where,
            include: {
                client: true,
                master: true,
                status: true,
                category: true,
                photos: true,
                review: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(id) {
        return this.prisma.order.findUnique({
            where: { id },
            include: {
                client: true,
                master: true,
                status: true,
                category: true,
                photos: true,
                review: true,
                writeOffs: { include: { material: true } },
                statusHistory: { include: { status: true, user: true }, orderBy: { changedAt: 'desc' } },
            },
        });
    }
    async update(id, updateOrderDto) {
        const order = await this.prisma.order.findUnique({
            where: { id },
            include: { status: true },
        });
        if (order && !['NEW', 'PENDING'].includes(order.status.code)) {
            throw new common_1.BadRequestException('Нельзя редактировать заказ в работе');
        }
        return this.prisma.order.update({
            where: { id },
            data: {
                furnitureType: updateOrderDto.furnitureType,
                defectDesc: updateOrderDto.defectDesc,
                pickupAddress: updateOrderDto.pickupAddress,
                deliveryAddress: updateOrderDto.deliveryAddress,
                selfDelivery: updateOrderDto.selfDelivery,
            },
        });
    }
    async updateStatus(id, statusId, userId) {
        const order = await this.prisma.order.findUnique({
            where: { id },
            include: { status: true },
        });
        if (!order)
            throw new common_1.BadRequestException('Заказ не найден');
        const newStatus = await this.prisma.orderStatus.findUnique({ where: { id: statusId } });
        if (!newStatus)
            throw new common_1.BadRequestException('Статус не найден');
        const allowed = this.statusTransitions[order.status?.code] || [];
        if (!allowed.includes(newStatus.code)) {
            throw new common_1.BadRequestException(`Нельзя перевести заказ из «${order.status.name}» в «${newStatus.name}». Откат статуса запрещён.`);
        }
        if (newStatus.code === 'PENDING' && !order.masterId) {
            throw new common_1.BadRequestException('Сначала назначьте мастера (статус «Ожидает»)');
        }
        if (newStatus.code === 'IN_PROGRESS' && !order.masterId) {
            throw new common_1.BadRequestException('Нельзя начать работу без назначенного мастера');
        }
        await this.prisma.order.update({
            where: { id },
            data: {
                statusId,
                completedDate: newStatus.code === 'COMPLETED' ? new Date() : null,
                masterId: newStatus.code === 'CANCELLED' ? null : order.masterId,
            },
        });
        await this.prisma.statusHistory.create({
            data: { orderId: id, statusId, changedBy: userId },
        });
        return this.findOne(id);
    }
    async assignMaster(id, masterId) {
        const pendingStatus = await this.prisma.orderStatus.findUnique({ where: { code: 'PENDING' } });
        await this.prisma.order.update({ where: { id }, data: { masterId, statusId: pendingStatus.id } });
        await this.prisma.statusHistory.create({ data: { orderId: id, statusId: pendingStatus.id, changedBy: masterId } });
        return this.findOne(id);
    }
    async acceptOrder(id, masterId) {
        const order = await this.prisma.order.findUnique({
            where: { id },
            include: { status: true },
        });
        if (!order)
            throw new common_1.BadRequestException('Заказ не найден');
        if (order.masterId && order.masterId !== masterId) {
            throw new common_1.BadRequestException('Заказ уже назначен другому мастеру');
        }
        if (!['NEW', 'PENDING'].includes(order.status.code)) {
            throw new common_1.BadRequestException('Заказ недоступен для принятия');
        }
        return this.assignMaster(id, masterId);
    }
    async releaseOrder(id, masterId) {
        const order = await this.prisma.order.findUnique({
            where: { id },
            include: { status: true },
        });
        if (!order)
            throw new common_1.BadRequestException('Заказ не найден');
        if (order.masterId !== masterId) {
            throw new common_1.ForbiddenException('Вы не можете отменить чужой заказ');
        }
        const newStatus = await this.prisma.orderStatus.findUnique({ where: { code: 'NEW' } });
        await this.prisma.order.update({
            where: { id },
            data: { masterId: null, statusId: newStatus.id, completedDate: null },
        });
        await this.prisma.statusHistory.create({
            data: { orderId: id, statusId: newStatus.id, changedBy: masterId },
        });
        return this.findOne(id);
    }
    async cancelOrder(id, userId) {
        const cancelledStatus = await this.prisma.orderStatus.findUnique({ where: { code: 'CANCELLED' } });
        await this.prisma.order.update({
            where: { id },
            data: { statusId: cancelledStatus.id, masterId: null },
        });
        await this.prisma.statusHistory.create({
            data: { orderId: id, statusId: cancelledStatus.id, changedBy: userId },
        });
        return this.findOne(id);
    }
    async addMaterialWriteOff(orderId, materialId, quantity) {
        const material = await this.prisma.material.findUnique({ where: { id: materialId } });
        if (material.quantity < quantity)
            throw new common_1.BadRequestException('Недостаточно материала');
        await this.prisma.material.update({
            where: { id: materialId },
            data: { quantity: { decrement: quantity } },
        });
        await this.prisma.materialWriteOff.create({ data: { orderId, materialId, quantity } });
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: { writeOffs: { include: { material: true } } },
        });
        const materialCost = order.writeOffs.reduce((sum, wo) => {
            return sum + Number(wo.material.purchasePrice) * wo.quantity;
        }, 0);
        return this.prisma.order.update({
            where: { id: orderId },
            data: { totalCost: Number(order.repairPrice) + materialCost },
        });
    }
    async payOrder(orderId, userId) {
        const order = await this.prisma.order.findUnique({ where: { id: orderId } });
        if (!order)
            throw new common_1.BadRequestException('Заказ не найден');
        await this.prisma.order.update({ where: { id: orderId }, data: { isPaid: true } });
        if (userId) {
            await this.prisma.payment.create({
                data: {
                    orderId,
                    userId,
                    amount: order.totalCost,
                    provider: 'manual',
                    status: 'succeeded',
                    paidAt: new Date(),
                },
            }).catch(() => { });
        }
        return this.findOne(orderId);
    }
    async addReview(orderId, userId, rating, comment) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: { status: true },
        });
        if (!order)
            throw new common_1.BadRequestException('Заказ не найден');
        if (order.clientId !== userId)
            throw new common_1.ForbiddenException('Только клиент может оставить отзыв');
        if (!['COMPLETED', 'CANCELLED'].includes(order.status.code)) {
            throw new common_1.BadRequestException('Отзыв можно оставить только после завершения');
        }
        const review = await this.prisma.orderReview.upsert({
            where: { orderId },
            update: { rating, comment },
            create: { orderId, userId, rating, comment },
        });
        return review;
    }
    async remove(id) {
        return this.prisma.order.delete({ where: { id } });
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map