"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCookieOptions = getCookieOptions;
exports.getCorsOrigins = getCorsOrigins;
exports.getCorsOptions = getCorsOptions;
function getCookieOptions(isDevelopment) {
    if (isDevelopment) {
        return {
            accessToken: {
                httpOnly: true,
                secure: false,
                sameSite: 'lax',
                domain: 'localhost',
                maxAge: 15 * 60 * 1000,
                path: '/',
            },
            refreshToken: {
                httpOnly: true,
                secure: false,
                sameSite: 'lax',
                domain: 'localhost',
                maxAge: 7 * 24 * 60 * 60 * 1000,
                path: '/',
            },
        };
    }
    return {
        accessToken: {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            maxAge: 15 * 60 * 1000,
            path: '/',
        },
        refreshToken: {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: '/',
        },
    };
}
function getCorsOrigins(isDevelopment) {
    if (isDevelopment) {
        return [
            'http://localhost:3000',
            'http://localhost:5173',
            'http://localhost:8080',
        ];
    }
    return [
        'https://your-frontend-domain.com',
        'https://api.your-domain.com',
    ];
}
function getCorsOptions(isDevelopment) {
    return {
        origin: getCorsOrigins(isDevelopment),
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    };
}
//# sourceMappingURL=cookie-options.js.map