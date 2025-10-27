import { Controller, Get } from '@nestjs/common';
import { HttpProxyService } from '../common/services/http-proxy.service';
import { servicesConfig } from '../../config/services.config';

@Controller('health')
export class HealthController {
  constructor(private readonly proxyService: HttpProxyService) {}

  @Get()
  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'api-gateway',
    };
  }

  @Get('services')
  async checkServices() {
    const services = [];

    // Check Auth Service
    try {
      await this.proxyService.get(servicesConfig.auth.url, '/api/v1/health');
      services.push({ name: 'auth-service', status: 'healthy' });
    } catch (error) {
      services.push({ name: 'auth-service', status: 'unhealthy' });
    }

    // Check Chat Service
    try {
      await this.proxyService.get(servicesConfig.chat.url, '/api/v1/health');
      services.push({ name: 'chat-service', status: 'healthy' });
    } catch (error) {
      services.push({ name: 'chat-service', status: 'unhealthy' });
    }

    // Check Media Service
    try {
      await this.proxyService.get(servicesConfig.media.url, '/api/v1/health');
      services.push({ name: 'media-service', status: 'healthy' });
    } catch (error) {
      services.push({ name: 'media-service', status: 'unhealthy' });
    }

    return {
      gateway: 'healthy',
      services,
      timestamp: new Date().toISOString(),
    };
  }
}
