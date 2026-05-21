import { Injectable, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async create(createOrderDto: any) {
    const newStatus: any = await (this.prisma as any).orderStatus.findUnique({ where: { code: 'NEW' } });

    let repairPrice = 0;
    if (createOrderDto.categoryId) {
      const category: any = await (this.prisma as any).furnitureCategory.findUnique({
        where: { id: Number(createOrderDto.categoryId) },
      });
      if (category) repairPrice = Number(category.basePrice);
    }

    let pickupAddress = createOrderDto.pickupAddress;
    if (!pickupAddress) {
      const client: any = await (this.prisma as any).user.findUnique({
        where: { id: Number(createOrderDto.clientId) },
      });
      pickupAddress = client?.address || '';
    }

    const order: any = await (this.prisma as any).order.create({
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

    await (this.prisma as any).statusHistory.create({
      data: { orderId: order.id, statusId: newStatus.id },
    });

    return this.findOne(order.id);
  }

  async findAll(filters: any) {
    const where: any = {};
    if (filters.statusId) where.statusId = parseInt(filters.statusId);
    if (filters.clientId) where.clientId = parseInt(filters.clientId);

    if (filters.active === 'true' || filters.active === true) {
      where.status = { code: { in: ['NEW', 'PENDING', 'IN_PROGRESS'] } };
    } else if (filters.history === 'true' || filters.history === true) {
      where.status = { code: { in: ['COMPLETED', 'CANCELLED'] } };
    }

    // Для мастера: все заказы (доступные + занятые + свои)
    if (filters.masterId && filters.scope !== 'all') {
      where.masterId = parseInt(filters.masterId);
    }

    return (this.prisma as any).order.findMany({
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

  async findOne(id: number) {
    return (this.prisma as any).order.findUnique({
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

  async update(id: number, updateOrderDto: any) {
    const order: any = await (this.prisma as any).order.findUnique({
      where: { id },
      include: { status: true },
    });

    if (order && !['NEW', 'PENDING'].includes(order.status.code)) {
      throw new BadRequestException('Нельзя редактировать заказ в работе');
    }

    return (this.prisma as any).order.update({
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

  private readonly statusTransitions: Record<string, string[]> = {
    NEW: ['PENDING', 'CANCELLED'],
    PENDING: ['IN_PROGRESS', 'CANCELLED'],
    IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
    COMPLETED: [],
    CANCELLED: [],
  };

  async updateStatus(id: number, statusId: number, userId?: number) {
    const order: any = await (this.prisma as any).order.findUnique({
      where: { id },
      include: { status: true },
    });
    if (!order) throw new BadRequestException('Заказ не найден');

    const newStatus: any = await (this.prisma as any).orderStatus.findUnique({ where: { id: statusId } });
    if (!newStatus) throw new BadRequestException('Статус не найден');

    const allowed = this.statusTransitions[order.status?.code] || [];
    if (!allowed.includes(newStatus.code)) {
      throw new BadRequestException(
        `Нельзя перевести заказ из «${order.status.name}» в «${newStatus.name}». Откат статуса запрещён.`,
      );
    }

    if (newStatus.code === 'PENDING' && !order.masterId) {
      throw new BadRequestException('Сначала назначьте мастера (статус «Ожидает»)');
    }

    if (newStatus.code === 'IN_PROGRESS' && !order.masterId) {
      throw new BadRequestException('Нельзя начать работу без назначенного мастера');
    }

    await (this.prisma as any).order.update({
      where: { id },
      data: {
        statusId,
        completedDate: newStatus.code === 'COMPLETED' ? new Date() : null,
        masterId: newStatus.code === 'CANCELLED' ? null : order.masterId,
      },
    });

    await (this.prisma as any).statusHistory.create({
      data: { orderId: id, statusId, changedBy: userId },
    });

    return this.findOne(id);
  }

  async assignMaster(id: number, masterId: number) {
    const pendingStatus: any = await (this.prisma as any).orderStatus.findUnique({ where: { code: 'PENDING' } });

    await (this.prisma as any).order.update({ where: { id }, data: { masterId, statusId: pendingStatus.id } });
    await (this.prisma as any).statusHistory.create({ data: { orderId: id, statusId: pendingStatus.id, changedBy: masterId } });

    return this.findOne(id);
  }

  async acceptOrder(id: number, masterId: number) {
    const order: any = await (this.prisma as any).order.findUnique({
      where: { id },
      include: { status: true },
    });

    if (!order) throw new BadRequestException('Заказ не найден');
    if (order.masterId && order.masterId !== masterId) {
      throw new BadRequestException('Заказ уже назначен другому мастеру');
    }
    if (!['NEW', 'PENDING'].includes(order.status.code)) {
      throw new BadRequestException('Заказ недоступен для принятия');
    }

    return this.assignMaster(id, masterId);
  }

  async releaseOrder(id: number, masterId: number) {
    const order: any = await (this.prisma as any).order.findUnique({
      where: { id },
      include: { status: true },
    });

    if (!order) throw new BadRequestException('Заказ не найден');
    if (order.masterId !== masterId) {
      throw new ForbiddenException('Вы не можете отменить чужой заказ');
    }

    const newStatus: any = await (this.prisma as any).orderStatus.findUnique({ where: { code: 'NEW' } });

    await (this.prisma as any).order.update({
      where: { id },
      data: { masterId: null, statusId: newStatus.id, completedDate: null },
    });

    await (this.prisma as any).statusHistory.create({
      data: { orderId: id, statusId: newStatus.id, changedBy: masterId },
    });

    return this.findOne(id);
  }

  async cancelOrder(id: number, userId?: number) {
    const cancelledStatus: any = await (this.prisma as any).orderStatus.findUnique({ where: { code: 'CANCELLED' } });

    await (this.prisma as any).order.update({
      where: { id },
      data: { statusId: cancelledStatus.id, masterId: null },
    });

    await (this.prisma as any).statusHistory.create({
      data: { orderId: id, statusId: cancelledStatus.id, changedBy: userId },
    });

    return this.findOne(id);
  }

  async addMaterialWriteOff(orderId: number, materialId: number, quantity: number) {
    const material: any = await (this.prisma as any).material.findUnique({ where: { id: materialId } });

    if (material.quantity < quantity) throw new BadRequestException('Недостаточно материала');

    await (this.prisma as any).material.update({
      where: { id: materialId },
      data: { quantity: { decrement: quantity } },
    });
    await (this.prisma as any).materialWriteOff.create({ data: { orderId, materialId, quantity } });

    const order: any = await (this.prisma as any).order.findUnique({
      where: { id: orderId },
      include: { writeOffs: { include: { material: true } } },
    });

    const materialCost = order.writeOffs.reduce((sum: number, wo: any) => {
      return sum + Number(wo.material.purchasePrice) * wo.quantity;
    }, 0);

    return (this.prisma as any).order.update({
      where: { id: orderId },
      data: { totalCost: Number(order.repairPrice) + materialCost },
    });
  }

  async payOrder(orderId: number, userId?: number) {
    const order: any = await (this.prisma as any).order.findUnique({ where: { id: orderId } });
    if (!order) throw new BadRequestException('Заказ не найден');

    await (this.prisma as any).order.update({ where: { id: orderId }, data: { isPaid: true } });

    if (userId) {
      await (this.prisma as any).payment.create({
        data: {
          orderId,
          userId,
          amount: order.totalCost,
          provider: 'manual',
          status: 'succeeded',
          paidAt: new Date(),
        },
      }).catch(() => {});
    }

    return this.findOne(orderId);
  }

  async addReview(orderId: number, userId: number, rating: number, comment: string) {
    const order: any = await (this.prisma as any).order.findUnique({
      where: { id: orderId },
      include: { status: true },
    });

    if (!order) throw new BadRequestException('Заказ не найден');
    if (order.clientId !== userId) throw new ForbiddenException('Только клиент может оставить отзыв');
    if (!['COMPLETED', 'CANCELLED'].includes(order.status.code)) {
      throw new BadRequestException('Отзыв можно оставить только после завершения');
    }

    const review = await (this.prisma as any).orderReview.upsert({
      where: { orderId },
      update: { rating, comment },
      create: { orderId, userId, rating, comment },
    });

    return review;
  }

  async remove(id: number) {
    return (this.prisma as any).order.delete({ where: { id } });
  }
}
