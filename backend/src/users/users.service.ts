import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({ include: { role: true } });
  }

  async findOne(id: number) {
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

  async createMaster(data: { email: string; phone: string; firstName: string; lastName: string; password: string }) {
    const masterRole = await this.prisma.role.findUnique({ where: { code: 'MASTER' } });
    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ email: data.email }, { phone: data.phone }] },
    });
    if (existing) throw new BadRequestException('Пользователь с таким email или телефоном уже существует');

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

  async update(id: number, data: any) {
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) throw new BadRequestException('Пользователь не найден');

    if (data.email && data.email !== existing.email) {
      const dup = await this.prisma.user.findFirst({ where: { email: data.email, id: { not: id } } });
      if (dup) throw new BadRequestException('Email уже используется');
    }
    if (data.phone && data.phone !== existing.phone) {
      const dup = await this.prisma.user.findFirst({ where: { phone: data.phone, id: { not: id } } });
      if (dup) throw new BadRequestException('Телефон уже используется');
    }

    const updateData: Record<string, string> = {};
    if (data.firstName !== undefined) updateData.firstName = data.firstName;
    if (data.lastName !== undefined) updateData.lastName = data.lastName;
    if (data.email !== undefined) updateData.email = data.email;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.address !== undefined) updateData.address = data.address;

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
    } catch (e: any) {
      if (e?.code === 'P2002') throw new BadRequestException('Email или телефон уже заняты');
      throw e;
    }
  }

  async changePassword(id: number, oldPassword: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    const isValid = await bcrypt.compare(oldPassword, user.passwordHash);
    if (!isValid) throw new BadRequestException('Неверный старый пароль');

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    return this.prisma.user.update({ where: { id }, data: { passwordHash: hashedPassword } });
  }

  async blockUser(id: number) {
    return this.prisma.user.update({ where: { id }, data: { isLocked: true } });
  }

  async unblockUser(id: number) {
    return this.prisma.user.update({ where: { id }, data: { isLocked: false } });
  }

  async remove(id: number) {
    const user = await this.prisma.user.findUnique({ where: { id }, include: { assignedTasks: { where: { status: { code: { notIn: ['COMPLETED', 'CANCELLED'] } } } } } });
    if (user.assignedTasks.length > 0) throw new BadRequestException('Нельзя удалить мастера с активными заказами');
    return this.prisma.user.delete({ where: { id } });
  }
}

