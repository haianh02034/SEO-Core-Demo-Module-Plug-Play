const isProd = process.env.NODE_ENV === 'production';

export const jwtConfig = {
  secret: process.env.JWT_SECRET || 'your-secret-key',
  accessTokenExpiresIn: '15m',
  refreshTokenExpiresIn: '7d',
  cookieOptions: {
    httpOnly: true,
    // For local development with http, secure must be false.
    // For production with https, it should be true.
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax', // 🔧 Fixed: 'lax' for dev HTTP, not 'none'
    // 🔧 Fixed: Remove domain for localhost - host-only cookie
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  },
};
