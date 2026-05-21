import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async validateUser(login: string, password: string): Promise<any> {
    const normalizedLogin = login.trim();

    const user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: normalizedLogin },
          { phone: normalizedLogin },
        ],
      },
      include: { role: true },
    });

    if (!user) return null;
    if (user.isLocked) throw new UnauthorizedException('Аккаунт заблокирован');

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return null;

    return user;
  }

  async login(user: { id: number }) {
    const u = await this.prisma.user.findUnique({
      where: { id: user.id },
      include: { role: true },
    });
    if (!u) throw new UnauthorizedException('Пользователь не найден');

    const payload = { sub: u.id, email: u.email, role: u.role.code };

    return {
      access_token: this.jwtService.sign(payload, { expiresIn: '1h' }),
      refresh_token: this.jwtService.sign(payload, { expiresIn: '30d' }),
      user: {
        id: u.id,
        email: u.email,
        phone: u.phone,
        firstName: u.firstName,
        lastName: u.lastName,
        role: u.role.code,
        address: u.address || '',
      },
    };
  }

  async register(data: {
    email: string;
    phone: string;
    firstName: string;
    lastName: string;
    password: string;
    address?: string;
  }) {
    const exist = await this.prisma.user.findFirst({
      where: { OR: [{ email: data.email }, { phone: data.phone }] },
    });
    if (exist) throw new BadRequestException('Пользователь уже существует');

    const clientRole = await this.prisma.role.findUnique({ where: { code: 'CLIENT' } });
    if (!clientRole) throw new BadRequestException('Роль CLIENT не найдена');

    const hash = await bcrypt.hash(data.password, 10);

    const newUser = await this.prisma.user.create({
      data: {
        email: data.email,
        phone: data.phone,
        firstName: data.firstName,
        lastName: data.lastName,
        passwordHash: hash,
        roleId: clientRole.id,
        address: data.address || '',
        clientProfile: { create: { address: data.address || '' } },
      },
    });

    return this.login({ id: newUser.id });
  }
}
