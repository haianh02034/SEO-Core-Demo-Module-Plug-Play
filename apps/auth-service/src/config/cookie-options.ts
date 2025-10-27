import { CookieOptions } from 'express';

export interface CookieConfig {
  accessToken: CookieOptions;
  refreshToken: CookieOptions;
}

export function getCookieOptions(isDevelopment: boolean): CookieConfig {
  if (isDevelopment) {
    // Development: localhost, cross-site requests between localhost ports
    return {
      accessToken: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        domain: 'localhost', // Enable cookie sharing between localhost ports (3000, 5173, etc.)
        maxAge: 15 * 60 * 1000, // 15 minutes
        path: '/',
      },
      refreshToken: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        domain: 'localhost', // Enable cookie sharing between localhost ports (3000, 5173, etc.)
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/',
      },
    };
  }

  // Production: cross-site requests, secure cookies with __Host- prefix
  return {
    accessToken: {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: 15 * 60 * 1000, // 15 minutes
      path: '/',
    },
    refreshToken: {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/',
      // Production uses __Host-prefix for maximum security
      // Note: This requires hosting on HTTPS only domain
    },
  };
}

export function getCorsOrigins(isDevelopment: boolean): string[] {
  if (isDevelopment) {
    return [
      'http://localhost:3000', // api-gateway
      'http://localhost:5173', // frontend (allows gateway-origin requests)
      'http://localhost:8080', // api-gateway (alternative port)
    ];
  }

  // Production origins - replace with actual domain
  return [
    'https://your-frontend-domain.com',
    'https://api.your-domain.com',
  ];
}

export function getCorsOptions(isDevelopment: boolean) {
  return {
    origin: getCorsOrigins(isDevelopment),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  };
}
