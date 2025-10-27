import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { SessionsService } from '../sessions/sessions.service';
import { EmailService } from './email.service';
import { PasswordResetCode } from './entities/password-reset-code.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { User } from '../users/entities/user.entity';
export declare class AuthService {
    private usersService;
    private sessionsService;
    private jwtService;
    private emailService;
    private passwordResetCodeRepository;
    constructor(usersService: UsersService, sessionsService: SessionsService, jwtService: JwtService, emailService: EmailService, passwordResetCodeRepository: Repository<PasswordResetCode>);
    validateUser(login: string, password: string): Promise<User | null>;
    register(registerDto: RegisterDto): Promise<{
        user: User;
        message: string;
    }>;
    login(loginDto: LoginDto, userAgent: string, ipAddress: string): Promise<{
        accessToken: string;
        refreshToken: string;
        user: User;
        requiresTwoFactor?: boolean;
        twoFactorToken?: string;
    }>;
    verifyTwoFactor(userId: number, twoFactorCode: string): Promise<{
        accessToken: string;
        refreshToken: string;
        user: User;
    }>;
    refreshToken(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    refreshTokenById(userId: number, tokenId: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    logout(refreshToken: string): Promise<{
        message: string;
    }>;
    logoutAll(userId: number): Promise<{
        message: string;
    }>;
    getUserSessions(userId: number): Promise<import("../sessions/entities/session.entity").UserSession[]>;
    generateTwoFactorSecret(userId: number): Promise<{
        secret: string;
        qrCode: string;
    }>;
    enableTwoFactor(userId: number, secret: string, token: string): Promise<{
        message: string;
    }>;
    disableTwoFactor(userId: number, password: string): Promise<{
        message: string;
    }>;
    forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<{
        message: string;
    }>;
    resetPassword(resetPasswordDto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    private findUserByLogin;
    private generateTokens;
}
