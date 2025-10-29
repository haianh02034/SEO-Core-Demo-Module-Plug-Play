import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class AuthService {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  private readonly authServiceUrl = this.configService.get('AUTH_SERVICE_URL', 'http://localhost:3001');

  async validateToken(token: string): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.authServiceUrl}/api/v1/auth/validate-token`, {
          headers: { Authorization: `Bearer ${token}` },
        })
      );
      return response.data;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  async getUser(userId: string): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.authServiceUrl}/api/v1/users/${userId}`)
      );
      return response.data;
    } catch (error) {
      throw new UnauthorizedException('User not found');
    }
  }
}