"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.jwtConfig = void 0;
const isProd = process.env.NODE_ENV === 'production';
exports.jwtConfig = {
    secret: process.env.JWT_SECRET || 'your-secret-key',
    accessTokenExpiresIn: '15m',
    refreshTokenExpiresIn: '7d',
    cookieOptions: {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'strict' : 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60 * 1000,
    },
};
//# sourceMappingURL=jwt.config.js.map