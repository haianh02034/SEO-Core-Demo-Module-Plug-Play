import { Module, Global } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './strategies/jwt.strategy';
import { HttpProxyService } from './services/http-proxy.service';

@Global()
@Module({
  imports: [
    HttpModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-secret-key', // 🔧 FIXED: Use SAME secret as auth service
      signOptions: { expiresIn: '15m' },
    }),
  ],
  providers: [JwtStrategy, HttpProxyService],
  exports: [HttpProxyService, JwtModule],
})
export class CommonModule {}
