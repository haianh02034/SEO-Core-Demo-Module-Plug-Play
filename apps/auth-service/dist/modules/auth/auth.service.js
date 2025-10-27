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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const jwt_1 = require("@nestjs/jwt");
const users_service_1 = require("../users/users.service");
const sessions_service_1 = require("../sessions/sessions.service");
const email_service_1 = require("./email.service");
const password_reset_code_entity_1 = require("./entities/password-reset-code.entity");
const jwt_config_1 = require("../../config/jwt.config");
const speakeasy = require("speakeasy");
const QRCode = require("qrcode");
const uuid_1 = require("uuid");
let AuthService = class AuthService {
    constructor(usersService, sessionsService, jwtService, emailService, passwordResetCodeRepository) {
        this.usersService = usersService;
        this.sessionsService = sessionsService;
        this.jwtService = jwtService;
        this.emailService = emailService;
        this.passwordResetCodeRepository = passwordResetCodeRepository;
    }
    async validateUser(login, password) {
        const user = await this.findUserByLogin(login);
        if (!user || !user.is_active) {
            return null;
        }
        const isPasswordValid = await this.usersService.validatePassword(user, password);
        if (!isPasswordValid) {
            return null;
        }
        return user;
    }
    async register(registerDto) {
        try {
            const user = await this.usersService.create(registerDto);
            return {
                user,
                message: 'User registered successfully',
            };
        }
        catch (error) {
            if (error instanceof common_1.ConflictException) {
                throw error;
            }
            throw new common_1.BadRequestException('Registration failed');
        }
    }
    async login(loginDto, userAgent, ipAddress) {
        const user = await this.validateUser(loginDto.email, loginDto.password);
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        if (user.two_factor_enabled) {
            if (!loginDto.twoFactorCode) {
                const tempTwoFactorSecret = speakeasy.generateSecret({ length: 20 }).base32;
                return { requiresTwoFactor: true, twoFactorToken: tempTwoFactorSecret, user, accessToken: '', refreshToken: '' };
            }
            const isValidTwoFactor = speakeasy.totp.verify({
                secret: user.two_factor_secret,
                encoding: 'base32',
                token: loginDto.twoFactorCode,
                window: 2,
            });
            if (!isValidTwoFactor) {
                throw new common_1.UnauthorizedException('Invalid two-factor authentication code');
            }
        }
        const tokens = await this.generateTokens(user);
        await this.sessionsService.createSession(user.id, tokens.refreshToken, tokens.tokenId, userAgent, ipAddress);
        await this.usersService.updateLastSeen(user.id);
        return {
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            user,
        };
    }
    async verifyTwoFactor(userId, twoFactorCode) {
        const user = await this.usersService.findById(userId);
        if (!user || !user.two_factor_enabled || !user.two_factor_secret) {
            throw new common_1.BadRequestException('Two-factor authentication not enabled for this user.');
        }
        const isValid = speakeasy.totp.verify({
            secret: user.two_factor_secret,
            encoding: 'base32',
            token: twoFactorCode,
            window: 2,
        });
        if (!isValid) {
            throw new common_1.UnauthorizedException('Invalid two-factor authentication code');
        }
        const tokens = await this.generateTokens(user);
        await this.sessionsService.createSession(user.id, tokens.refreshToken, tokens.tokenId, '2FA Verified Login', 'N/A');
        await this.usersService.updateLastSeen(user.id);
        return {
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            user,
        };
    }
    async refreshToken(refreshToken) {
        const session = await this.sessionsService.findByRefreshToken(refreshToken);
        if (!session || session.expires_at < new Date()) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const user = session.user;
        if (!user.is_active) {
            throw new common_1.UnauthorizedException('User account is disabled');
        }
        const tokens = await this.generateTokens(user);
        await this.sessionsService.updateRefreshToken(session.id, tokens.refreshToken);
        await this.sessionsService.updateLastActivity(session.id);
        return tokens;
    }
    async refreshTokenById(userId, tokenId) {
        const session = await this.sessionsService.findByUserIdAndTokenId(userId, tokenId);
        if (!session || session.expires_at < new Date()) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const user = session.user;
        if (!user.is_active) {
            throw new common_1.UnauthorizedException('User account is disabled');
        }
        const tokens = await this.generateTokens(user);
        await this.sessionsService.updateRefreshTokenById(session.id, tokens.refreshToken);
        await this.sessionsService.updateLastActivity(session.id);
        return tokens;
    }
    async logout(refreshToken) {
        const session = await this.sessionsService.findByRefreshToken(refreshToken);
        if (session) {
            await this.sessionsService.deleteSession(session.id);
        }
        return { message: 'Logged out successfully' };
    }
    async logoutAll(userId) {
        await this.sessionsService.deleteUserSessions(userId);
        return { message: 'Logged out from all devices' };
    }
    async getUserSessions(userId) {
        return await this.sessionsService.findUserSessions(userId);
    }
    async generateTwoFactorSecret(userId) {
        const user = await this.usersService.findById(userId);
        const secret = speakeasy.generateSecret({
            name: `Chat App (${user.email})`,
            issuer: 'Chat Application',
        });
        const qrCode = await QRCode.toDataURL(secret.otpauth_url);
        return {
            secret: secret.base32,
            qrCode,
        };
    }
    async enableTwoFactor(userId, secret, token) {
        const isValid = speakeasy.totp.verify({
            secret,
            encoding: 'base32',
            token,
            window: 2,
        });
        if (!isValid) {
            throw new common_1.BadRequestException('Invalid verification code');
        }
        await this.usersService.enableTwoFactor(userId, secret);
        return { message: 'Two-factor authentication enabled successfully' };
    }
    async disableTwoFactor(userId, password) {
        const user = await this.usersService.findById(userId);
        const isPasswordValid = await this.usersService.validatePassword(user, password);
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('Invalid password');
        }
        await this.usersService.disableTwoFactor(userId);
        return { message: 'Two-factor authentication disabled successfully' };
    }
    async forgotPassword(forgotPasswordDto) {
        const user = await this.usersService.findByEmail(forgotPasswordDto.email);
        if (!user || !user.is_active) {
            return { message: 'If an account with that email exists, a password reset code has been sent.' };
        }
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date();
        expiresAt.setMinutes(expiresAt.getMinutes() + 15);
        const resetCode = this.passwordResetCodeRepository.create({
            user_id: user.id,
            code,
            expires_at: expiresAt,
        });
        await this.passwordResetCodeRepository.save(resetCode);
        try {
            await this.emailService.sendPasswordResetCode(user.email, code);
        }
        catch (error) {
            console.error('Failed to send password reset email:', error);
            throw new common_1.BadRequestException('Failed to send password reset email');
        }
        return { message: 'If an account with that email exists, a password reset code has been sent.' };
    }
    async resetPassword(resetPasswordDto) {
        const user = await this.usersService.findByEmail(resetPasswordDto.email);
        if (!user || !user.is_active) {
            throw new common_1.NotFoundException('Invalid email or reset code');
        }
        const resetCode = await this.passwordResetCodeRepository.findOne({
            where: {
                user_id: user.id,
                code: resetPasswordDto.code,
                used: false,
            },
            order: { created_at: 'DESC' },
        });
        if (!resetCode || resetCode.expires_at < new Date()) {
            throw new common_1.BadRequestException('Invalid or expired reset code');
        }
        await this.usersService.updatePassword(user.id, resetPasswordDto.newPassword);
        await this.passwordResetCodeRepository.update(resetCode.id, { used: true });
        await this.passwordResetCodeRepository.delete({ user_id: user.id });
        return { message: 'Password reset successfully' };
    }
    async findUserByLogin(login) {
        if (login.includes('@')) {
            return await this.usersService.findByEmail(login);
        }
        return await this.usersService.findByUsername(login);
    }
    async generateTokens(user) {
        const payload = {
            username: user.username,
            sub: user.id,
            email: user.email,
        };
        const accessToken = this.jwtService.sign(payload, {
            expiresIn: jwt_config_1.jwtConfig.accessTokenExpiresIn,
        });
        const tokenId = (0, uuid_1.v4)();
        const refreshToken = this.jwtService.sign({ sub: user.id, tokenId: tokenId }, { expiresIn: jwt_config_1.jwtConfig.refreshTokenExpiresIn });
        return { accessToken, refreshToken, tokenId };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(4, (0, typeorm_1.InjectRepository)(password_reset_code_entity_1.PasswordResetCode)),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        sessions_service_1.SessionsService,
        jwt_1.JwtService,
        email_service_1.EmailService,
        typeorm_2.Repository])
], AuthService);
//# sourceMappingURL=auth.service.js.map