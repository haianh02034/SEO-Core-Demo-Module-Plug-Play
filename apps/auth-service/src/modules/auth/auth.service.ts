import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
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
import { jwtConfig } from '../../config/jwt.config';
import * as speakeasy from 'speakeasy';
import * as QRCode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private sessionsService: SessionsService,
    private jwtService: JwtService,
    private emailService: EmailService,
    @InjectRepository(PasswordResetCode)
    private passwordResetCodeRepository: Repository<PasswordResetCode>,
  ) {}

  async validateUser(login: string, password: string): Promise<User | null> {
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

  async register(registerDto: RegisterDto): Promise<{ user: User; message: string }> {
    try {
      const user = await this.usersService.create(registerDto);
      return {
        user,
        message: 'User registered successfully',
      };
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new BadRequestException('Registration failed');
    }
  }

  async login(
    loginDto: LoginDto,
    userAgent: string,
    ipAddress: string,
  ): Promise<{
    accessToken: string;
    refreshToken: string;
    user: User;
    requiresTwoFactor?: boolean;
    twoFactorToken?: string; // Add twoFactorToken here
  }> {
    const user = await this.validateUser(loginDto.email, loginDto.password);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check 2FA if enabled
    if (user.two_factor_enabled) {
      if (!loginDto.twoFactorCode) {
        // Generate a temporary 2FA token (secret) to send to the frontend for verification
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
        throw new UnauthorizedException('Invalid two-factor authentication code');
      }
    }

    const tokens = await this.generateTokens(user);

    // Create session
    await this.sessionsService.createSession(
      user.id,
      tokens.refreshToken,
      tokens.tokenId, // Pass tokenId here
      userAgent,
      ipAddress,
    );

    // Update last seen
    await this.usersService.updateLastSeen(user.id);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user,
    };
  }

  async verifyTwoFactor(userId: number, twoFactorCode: string): Promise<{ accessToken: string; refreshToken: string; user: User }> {
    const user = await this.usersService.findById(userId);

    if (!user || !user.two_factor_enabled || !user.two_factor_secret) {
      throw new BadRequestException('Two-factor authentication not enabled for this user.');
    }

    const isValid = speakeasy.totp.verify({
      secret: user.two_factor_secret,
      encoding: 'base32',
      token: twoFactorCode,
      window: 2,
    });

    if (!isValid) {
      throw new UnauthorizedException('Invalid two-factor authentication code');
    }

    // If 2FA is valid, generate new tokens and return user
    const tokens = await this.generateTokens(user);

    // Create a new session for the verified login
    await this.sessionsService.createSession(
      user.id,
      tokens.refreshToken,
      tokens.tokenId,
      '2FA Verified Login', // User-Agent for 2FA verification
      'N/A', // IP address for 2FA verification
    );

    await this.usersService.updateLastSeen(user.id);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user,
    };
  }

  async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const session = await this.sessionsService.findByRefreshToken(refreshToken);

    if (!session || session.expires_at < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = session.user;
    if (!user.is_active) {
      throw new UnauthorizedException('User account is disabled');
    }

    const tokens = await this.generateTokens(user);

    // Update session with new refresh token
    await this.sessionsService.updateRefreshToken(session.id, tokens.refreshToken);
    await this.sessionsService.updateLastActivity(session.id);

    return tokens;
  }

  async refreshTokenById(userId: number, tokenId: string): Promise<{ accessToken: string; refreshToken: string }> {
    // Find the session using the tokenId. The tokenId is part of the refresh token JWT.
    // The sessionsService.findByUserIdAndTokenId is designed to find a session by userId and tokenId.
    const session = await this.sessionsService.findByUserIdAndTokenId(userId, tokenId);

    if (!session || session.expires_at < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = session.user;
    if (!user.is_active) {
      throw new UnauthorizedException('User account is disabled');
    }

    // Generate new tokens
    const tokens = await this.generateTokens(user);

    // Update session with new refresh token.
    // The sessionsService.updateRefreshTokenById is used here, which implies it might use the session ID.
    // The `session` object returned by `findByUserIdAndTokenId` should contain the session ID.
    await this.sessionsService.updateRefreshTokenById(session.id, tokens.refreshToken);
    await this.sessionsService.updateLastActivity(session.id);

    return tokens;
  }

  async logout(refreshToken: string): Promise<{ message: string }> {
    const session = await this.sessionsService.findByRefreshToken(refreshToken);

    if (session) {
      await this.sessionsService.deleteSession(session.id);
    }

    return { message: 'Logged out successfully' };
  }

  async logoutAll(userId: number): Promise<{ message: string }> {
    await this.sessionsService.deleteUserSessions(userId);
    return { message: 'Logged out from all devices' };
  }

  async getUserSessions(userId: number) {
    return await this.sessionsService.findUserSessions(userId);
  }

  async generateTwoFactorSecret(userId: number): Promise<{ secret: string; qrCode: string }> {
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

  async enableTwoFactor(userId: number, secret: string, token: string): Promise<{ message: string }> {
    const isValid = speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 2,
    });

    if (!isValid) {
      throw new BadRequestException('Invalid verification code');
    }

    await this.usersService.enableTwoFactor(userId, secret);

    return { message: 'Two-factor authentication enabled successfully' };
  }

  async disableTwoFactor(userId: number, password: string): Promise<{ message: string }> {
    const user = await this.usersService.findById(userId);

    const isPasswordValid = await this.usersService.validatePassword(user, password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid password');
    }

    await this.usersService.disableTwoFactor(userId);

    return { message: 'Two-factor authentication disabled successfully' };
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<{ message: string }> {
    const user = await this.usersService.findByEmail(forgotPasswordDto.email);

    if (!user || !user.is_active) {
      // Don't reveal whether the email exists or not for security
      return { message: 'If an account with that email exists, a password reset code has been sent.' };
    }

    // Generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Set expiration to 15 minutes from now
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 15);

    // Save reset code to database
    const resetCode = this.passwordResetCodeRepository.create({
      user_id: user.id,
      code,
      expires_at: expiresAt,
    });
    await this.passwordResetCodeRepository.save(resetCode);

    // Send email
    try {
      await this.emailService.sendPasswordResetCode(user.email, code);
    } catch (error) {
      console.error('Failed to send password reset email:', error);
      throw new BadRequestException('Failed to send password reset email');
    }

    return { message: 'If an account with that email exists, a password reset code has been sent.' };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto): Promise<{ message: string }> {
    const user = await this.usersService.findByEmail(resetPasswordDto.email);

    if (!user || !user.is_active) {
      throw new NotFoundException('Invalid email or reset code');
    }

    // Find valid reset code
    const resetCode = await this.passwordResetCodeRepository.findOne({
      where: {
        user_id: user.id,
        code: resetPasswordDto.code,
        used: false,
      },
      order: { created_at: 'DESC' },
    });

    if (!resetCode || resetCode.expires_at < new Date()) {
      throw new BadRequestException('Invalid or expired reset code');
    }

    // Update password
    await this.usersService.updatePassword(user.id, resetPasswordDto.newPassword);

    // Mark code as used
    await this.passwordResetCodeRepository.update(resetCode.id, { used: true });

    // Delete all reset codes for this user (optional security measure)
    await this.passwordResetCodeRepository.delete({ user_id: user.id });

    return { message: 'Password reset successfully' };
  }

  private async findUserByLogin(login: string): Promise<User | null> {
    // Try to find by email first
    if (login.includes('@')) {
      return await this.usersService.findByEmail(login);
    }

    // Otherwise, try to find by username
    return await this.usersService.findByUsername(login);
  }

  private async generateTokens(user: User): Promise<{ accessToken: string; refreshToken: string; tokenId: string }> {
    const payload = {
      username: user.username,
      sub: user.id,
      email: user.email,
    };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: jwtConfig.accessTokenExpiresIn,
    });

    const tokenId = uuidv4(); // Generate tokenId here
    const refreshToken = this.jwtService.sign(
      { sub: user.id, tokenId: tokenId }, // Use tokenId in refreshToken payload
      { expiresIn: jwtConfig.refreshTokenExpiresIn },
    );

    return { accessToken, refreshToken, tokenId }; // Return tokenId
  }
}
