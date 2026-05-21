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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("../prisma.service");
const bcrypt = __importStar(require("bcryptjs"));
let AuthService = class AuthService {
    constructor(prisma, jwtService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
    }
    async validateUser(login, password) {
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
        if (!user)
            return null;
        if (user.isLocked)
            throw new common_1.UnauthorizedException('Аккаунт заблокирован');
        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid)
            return null;
        return user;
    }
    async login(user) {
        const u = await this.prisma.user.findUnique({
            where: { id: user.id },
            include: { role: true },
        });
        if (!u)
            throw new common_1.UnauthorizedException('Пользователь не найден');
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
    async register(data) {
        const exist = await this.prisma.user.findFirst({
            where: { OR: [{ email: data.email }, { phone: data.phone }] },
        });
        if (exist)
            throw new common_1.BadRequestException('Пользователь уже существует');
        const clientRole = await this.prisma.role.findUnique({ where: { code: 'CLIENT' } });
        if (!clientRole)
            throw new common_1.BadRequestException('Роль CLIENT не найдена');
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
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map