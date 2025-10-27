import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
export declare class AuthController {
    private readonly authService;
    private readonly cookieOptions;
    constructor(authService: AuthService);
    register(registerDto: RegisterDto): Promise<{
        user: import("../users/entities/user.entity").User;
        message: string;
    }>;
    login(loginDto: LoginDto, req: any, res: any): Promise<{
        requiresTwoFactor: boolean;
        twoFactorToken: string;
        accessToken?: undefined;
        user?: undefined;
    } | {
        accessToken: string;
        user: import("../users/entities/user.entity").User;
        requiresTwoFactor?: undefined;
        twoFactorToken?: undefined;
    }>;
    refreshToken(req: any, res: any): Promise<{
        accessToken: string;
    }>;
    logout(req: any, res: any): Promise<{
        message: string;
    }>;
    logoutAll(req: any, res: any): Promise<{
        message: string;
    }>;
    getSessions(req: any): Promise<import("../sessions/entities/session.entity").UserSession[]>;
    generateTwoFactorSecret(req: any): Promise<{
        secret: string;
        qrCode: string;
    }>;
    enableTwoFactor(req: any, body: {
        secret: string;
        token: string;
    }): Promise<{
        message: string;
    }>;
    disableTwoFactor(req: any, body: {
        password: string;
    }): Promise<{
        message: string;
    }>;
    forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<{
        message: string;
    }>;
    resetPassword(resetPasswordDto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    getProfile(req: any): Promise<any>;
}
