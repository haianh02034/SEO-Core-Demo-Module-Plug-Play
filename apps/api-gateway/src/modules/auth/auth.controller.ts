import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Headers,
  Req,
  Res,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { LoggingInterceptor } from '../common/interceptors/logging.interceptor';
import { HttpProxyService } from '../common/services/http-proxy.service';
import { servicesConfig } from '../../config/services.config';

@Controller('auth')
@UseInterceptors(LoggingInterceptor)
export class AuthController {
  constructor(private readonly proxyService: HttpProxyService) {}

  @Post('register')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async register(@Body() body: any) {
    return this.proxyService.post(
      servicesConfig.auth.url,
      '/api/v1/auth/register',
      body
    );
  }

  @Post('login')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async login(
    @Body() body: any,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.proxyService.post(
      servicesConfig.auth.url,
      '/api/v1/auth/login',
      body,
      {
        'User-Agent': req.get('User-Agent'),
        'X-Forwarded-For': req.ip,
      },
    );

    // Forward Set-Cookie headers from auth service to client
    if (result.headers?.['set-cookie']) {
      result.headers['set-cookie'].forEach((cookie: string) => {
        res.setHeader('Set-Cookie', cookie);
      });
    }

    return result.data;
  }

  @Post('refresh')
  async refreshToken(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    // Extract cookies from req.cookies (parsed by cookie-parser middleware)
    const refreshToken = req.cookies?.refreshToken;
    const cookieHeader = req.headers?.cookie;

    // 🔥 Log xác nhận cookie có vào Gateway hay chưa
    console.log('🍪 Refresh token from req.cookies:', refreshToken?.substring(0, 50) + '...');
    console.log('🍪 Raw cookie header from request:', cookieHeader?.substring(0, 100) + '...');
    console.log('🔗 Gateway forwarding to Auth Service:', servicesConfig.auth.url);

    // Forward only the refreshToken as a cookie header (not the entire cookie header)
    // This ensures clean cookie parsing on the auth service side
    const result = await this.proxyService.post(
      servicesConfig.auth.url,
      '/api/v1/auth/refresh',
      undefined, // No body data
      {
        Cookie: refreshToken ? `refreshToken=${refreshToken}` : undefined,
      },
    );

    // Forward Set-Cookie headers from auth service to client
    if (result.headers?.['set-cookie']) {
      result.headers['set-cookie'].forEach((cookie: string) => {
        res.setHeader('Set-Cookie', cookie);
      });
    }

    console.log('✅ Gateway received response from Auth Service');
    return result.data;
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(
    @Headers('authorization') auth: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.proxyService.post(
      servicesConfig.auth.url,
      '/api/v1/auth/logout',
      {},
      {
        Authorization: auth,
        Cookie: req.headers.cookie,
      },
    );

    res.clearCookie('refreshToken');
    return result.data;
  }

  @Post('logout-all')
  @UseGuards(JwtAuthGuard)
  async logoutAll(@Headers('authorization') auth: string) {
    return this.proxyService.post(
      servicesConfig.auth.url,
      '/api/v1/auth/logout-all',
      {},
      { Authorization: auth },
    );
  }

  @Get('sessions')
  @UseGuards(JwtAuthGuard)
  async getSessions(@Headers('authorization') auth: string) {
    return this.proxyService.get(servicesConfig.auth.url, '/api/v1/auth/sessions', {
      Authorization: auth,
    });
  }

  @Post('2fa/generate')
  @UseGuards(JwtAuthGuard)
  async generateTwoFactor(@Headers('authorization') auth: string) {
    return this.proxyService.post(
      servicesConfig.auth.url,
      '/api/v1/auth/2fa/generate',
      {},
      { Authorization: auth },
    );
  }

  @Post('2fa/enable')
  @UseGuards(JwtAuthGuard)
  async enableTwoFactor(@Body() body: any, @Headers('authorization') auth: string) {
    return this.proxyService.post(servicesConfig.auth.url, '/api/v1/auth/2fa/enable', body, {
      Authorization: auth,
    });
  }

  @Post('2fa/disable')
  @UseGuards(JwtAuthGuard)
  async disableTwoFactor(@Body() body: any, @Headers('authorization') auth: string) {
    return this.proxyService.post(servicesConfig.auth.url, '/api/v1/auth/2fa/disable', body, {
      Authorization: auth,
    });
  }

  @Post('2fa/verify')
  async verifyTwoFactor(@Body() body: any) {
    return this.proxyService.post(servicesConfig.auth.url, '/api/v1/auth/2fa/verify', body);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Headers('authorization') auth: string) {
    return this.proxyService.get(servicesConfig.auth.url, '/api/v1/auth/me', {
      Authorization: auth,
    });
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  async getUserProfile(@Headers('authorization') auth: string) {
    return this.proxyService.get(servicesConfig.auth.url, '/api/v1/users/profile', {
      Authorization: auth,
    });
  }

  @Patch('profile')
  @UseGuards(JwtAuthGuard)
  async updateProfile(@Body() body: any, @Headers('authorization') auth: string) {
    return this.proxyService.patch(servicesConfig.auth.url, '/api/v1/users/profile', body, {
      Authorization: auth,
    });
  }

  @Post('forgot-password')
  @Throttle({ default: { limit: 3, ttl: 300000 } })
  async forgotPassword(@Body() body: any) {
    return this.proxyService.post(servicesConfig.auth.url, '/api/v1/auth/forgot-password', body);
  }

  @Post('reset-password')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async resetPassword(@Body() body: any) {
    return this.proxyService.post(servicesConfig.auth.url, '/api/v1/auth/reset-password', body);
  }
}
