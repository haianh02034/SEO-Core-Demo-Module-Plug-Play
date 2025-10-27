import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Response,
  Get,
  UseInterceptors,
  ClassSerializerInterceptor,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RefreshTokenGuard } from './guards/refresh-token.guard';
import { getCookieOptions } from '../../config/cookie-options';

@Controller('auth')
@UseInterceptors(ClassSerializerInterceptor)
export class AuthController {
  private readonly cookieOptions = getCookieOptions(process.env.NODE_ENV !== 'production');

  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // 5 requests per minute
  async register(@Body() registerDto: RegisterDto) {
    return await this.authService.register(registerDto);
  }

  @Post('login')
  @Throttle({ default: { limit: 10, ttl: 60000 } }) // 10 requests per minute
  async login(
    @Body() loginDto: LoginDto,
    @Request() req,
    @Response({ passthrough: true }) res,
  ) {
    const userAgent = req.get('User-Agent') || '';
    const ipAddress = req.ip || req.connection.remoteAddress;

    const result = await this.authService.login(loginDto, userAgent, ipAddress);

    if (result.requiresTwoFactor) {
      return { requiresTwoFactor: true, twoFactorToken: result.twoFactorToken };
    }

    // Set refresh token as httpOnly cookie
    res.cookie('refreshToken', result.refreshToken, this.cookieOptions.refreshToken);
    console.log('🔐 Setting refresh token cookie:', result.refreshToken.substring(0, 50) + '...');
    console.log('🍪 Cookie options:', this.cookieOptions.refreshToken);

    // ➡️ Log Set-Cookie header để kiểm tra browser có nhận được không
    console.log('➡️ Sending Set-Cookie header:', res.getHeaders()['set-cookie']);

    return {
      accessToken: result.accessToken,
      user: result.user,
    };
  }

  @Post('refresh')
  @UseGuards(RefreshTokenGuard)
  @Throttle({ default: { limit: 10, ttl: 60000 } }) // 10 requests per minute per IP
  async refreshToken(
    @Request() req,
    @Response({ passthrough: true }) res,
  ) {
    const { userId, refreshTokenId } = req.user;
    console.log('🧩 Incoming refresh cookies (raw header):', req.headers.cookie); // Added log for raw cookie header
    console.log('🔄 Refresh token request received for user:', userId);
    console.log('🍪 Refresh token cookie received (parsed):', req.cookies?.refreshToken?.substring(0, 50) + '...'); // Renamed for clarity

    const tokens = await this.authService.refreshTokenById(userId, refreshTokenId);

    // Update refresh token cookie
    res.cookie('refreshToken', tokens.refreshToken, this.cookieOptions.refreshToken);
    console.log('🔄 Setting new refresh token cookie:', tokens.refreshToken.substring(0, 50) + '...');
    console.log('🍪 Refresh cookie options:', this.cookieOptions.refreshToken);

    return {
      accessToken: tokens.accessToken,
    };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(@Request() req, @Response({ passthrough: true }) res) {
    const refreshToken = req.cookies?.refreshToken;

    if (refreshToken) {
      await this.authService.logout(refreshToken);
    }

    // Clear refresh token cookie
    res.clearCookie('refreshToken');

    return { message: 'Logged out successfully' };
  }

  @Post('logout-all')
  @UseGuards(JwtAuthGuard)
  async logoutAll(@Request() req, @Response({ passthrough: true }) res) {
    await this.authService.logoutAll(req.user.userId);

    // Clear refresh token cookie
    res.clearCookie('refreshToken');

    return { message: 'Logged out from all devices' };
  }

  @Get('sessions')
  @UseGuards(JwtAuthGuard)
  async getSessions(@Request() req) {
    return await this.authService.getUserSessions(req.user.userId);
  }

  @Post('2fa/generate')
  @UseGuards(JwtAuthGuard)
  async generateTwoFactorSecret(@Request() req) {
    return await this.authService.generateTwoFactorSecret(req.user.userId);
  }

  @Post('2fa/enable')
  @UseGuards(JwtAuthGuard)
  async enableTwoFactor(
    @Request() req,
    @Body() body: { secret: string; token: string },
  ) {
    return await this.authService.enableTwoFactor(
      req.user.userId,
      body.secret,
      body.token,
    );
  }

  @Post('2fa/disable')
  @UseGuards(JwtAuthGuard)
  async disableTwoFactor(
    @Request() req,
    @Body() body: { password: string },
  ) {
    return await this.authService.disableTwoFactor(req.user.userId, body.password);
  }

  @Post('forgot-password')
  @Throttle({ default: { limit: 3, ttl: 300000 } }) // 3 requests per 5 minutes
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return await this.authService.forgotPassword(forgotPasswordDto);
  }

  @Post('reset-password')
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // 5 requests per minute
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return await this.authService.resetPassword(resetPasswordDto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Request() req) {
    return req.user;
  }
}
