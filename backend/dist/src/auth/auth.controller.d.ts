import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    login(loginDto: LoginDto, req: any): Promise<{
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
    register(registerDto: RegisterDto): Promise<{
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
