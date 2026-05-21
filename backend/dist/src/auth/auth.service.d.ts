import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma.service';
export declare class AuthService {
    private prisma;
    private jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    validateUser(login: string, password: string): Promise<any>;
    login(user: {
        id: number;
    }): Promise<{
        access_token: string;
        refresh_token: string;
        user: {
            id: number;
            email: string;
            phone: string;
            firstName: string;
            lastName: string;
            role: string;
            address: string;
        };
    }>;
    register(data: {
        email: string;
        phone: string;
        firstName: string;
        lastName: string;
        password: string;
        address?: string;
    }): Promise<{
        access_token: string;
        refresh_token: string;
        user: {
            id: number;
            email: string;
            phone: string;
            firstName: string;
            lastName: string;
            role: string;
            address: string;
        };
    }>;
}
