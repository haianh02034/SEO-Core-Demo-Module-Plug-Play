import { CookieOptions } from 'express';
export interface CookieConfig {
    accessToken: CookieOptions;
    refreshToken: CookieOptions;
}
export declare function getCookieOptions(isDevelopment: boolean): CookieConfig;
export declare function getCorsOrigins(isDevelopment: boolean): string[];
export declare function getCorsOptions(isDevelopment: boolean): {
    origin: string[];
    credentials: boolean;
    methods: string[];
    allowedHeaders: string[];
};
