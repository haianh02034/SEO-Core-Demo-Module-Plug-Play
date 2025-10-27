export declare const jwtConfig: {
    secret: string;
    accessTokenExpiresIn: string;
    refreshTokenExpiresIn: string;
    cookieOptions: {
        httpOnly: boolean;
        secure: boolean;
        sameSite: string;
        path: string;
        maxAge: number;
    };
};
