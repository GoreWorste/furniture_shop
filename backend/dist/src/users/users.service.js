"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const bcrypt = __importStar(require("bcryptjs"));
let UsersService = class UsersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll() {
        return this.prisma.user.findMany({ include: { role: true } });
    }
    async findOne(id) {
        return this.prisma.user.findUnique({
            where: { id },
            include: { role: true, clientProfile: true, orders: { include: { status: true } }, assignedTasks: true }
        });
    }
    async findClients() {
        const clientRole = await this.prisma.role.findUnique({ where: { code: 'CLIENT' } });
        return this.prisma.user.findMany({
            where: { roleId: clientRole.id },
            include: {
                clientProfile: true,
                orders: { include: { status: true }, orderBy: { createdAt: 'desc' } },
            },
        });
    }
    async findMasters() {
        const masterRole = await this.prisma.role.findUnique({ where: { code: 'MASTER' } });
        return this.prisma.user.findMany({
            where: { roleId: masterRole.id },
            include: { assignedTasks: { include: { status: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }
    async createMaster(data) {
        const masterRole = await this.prisma.role.findUnique({ where: { code: 'MASTER' } });
        const existing = await this.prisma.user.findFirst({
            where: { OR: [{ email: data.email }, { phone: data.phone }] },
        });
        if (existing)
            throw new common_1.BadRequestException('Пользователь с таким email или телефоном уже существует');
        const passwordHash = await bcrypt.hash(data.password, 10);
        return this.prisma.user.create({
            data: {
                email: data.email,
                phone: data.phone,
                firstName: data.firstName,
                lastName: data.lastName,
                passwordHash,
                roleId: masterRole.id,
            },
            include: { role: true },
        });
    }
    async update(id, data) {
        const existing = await this.prisma.user.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.BadRequestException('Пользователь не найден');
        if (data.email && data.email !== existing.email) {
            const dup = await this.prisma.user.findFirst({ where: { email: data.email, id: { not: id } } });
            if (dup)
                throw new common_1.BadRequestException('Email уже используется');
        }
        if (data.phone && data.phone !== existing.phone) {
            const dup = await this.prisma.user.findFirst({ where: { phone: data.phone, id: { not: id } } });
            if (dup)
                throw new common_1.BadRequestException('Телефон уже используется');
        }
        const updateData = {};
        if (data.firstName !== undefined)
            updateData.firstName = data.firstName;
        if (data.lastName !== undefined)
            updateData.lastName = data.lastName;
        if (data.email !== undefined)
            updateData.email = data.email;
        if (data.phone !== undefined)
            updateData.phone = data.phone;
        if (data.address !== undefined)
            updateData.address = data.address;
        if (data.address !== undefined) {
            await this.prisma.clientProfile.upsert({
                where: { userId: id },
                update: { address: data.address },
                create: { userId: id, address: data.address },
            });
        }
        try {
            return await this.prisma.user.update({
                where: { id },
                data: updateData,
                include: { role: true, clientProfile: true, orders: { include: { status: true } } },
            });
        }
        catch (e) {
            if (e?.code === 'P2002')
                throw new common_1.BadRequestException('Email или телефон уже заняты');
            throw e;
        }
    }
    async changePassword(id, oldPassword, newPassword) {
        const user = await this.prisma.user.findUnique({ where: { id } });
        const isValid = await bcrypt.compare(oldPassword, user.passwordHash);
        if (!isValid)
            throw new common_1.BadRequestException('Неверный старый пароль');
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        return this.prisma.user.update({ where: { id }, data: { passwordHash: hashedPassword } });
    }
    async blockUser(id) {
        return this.prisma.user.update({ where: { id }, data: { isLocked: true } });
    }
    async unblockUser(id) {
        return this.prisma.user.update({ where: { id }, data: { isLocked: false } });
    }
    async remove(id) {
        const user = await this.prisma.user.findUnique({ where: { id }, include: { assignedTasks: { where: { status: { code: { notIn: ['COMPLETED', 'CANCELLED'] } } } } } });
        if (user.assignedTasks.length > 0)
            throw new common_1.BadRequestException('Нельзя удалить мастера с активными заказами');
        return this.prisma.user.delete({ where: { id } });
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map