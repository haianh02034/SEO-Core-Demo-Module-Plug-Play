import { Repository } from 'typeorm';
import { UserSession } from './entities/session.entity';
export declare class SessionsService {
    private sessionsRepository;
    constructor(sessionsRepository: Repository<UserSession>);
    createSession(userId: number, refreshToken: string, tokenId: string, userAgent: string, ipAddress: string): Promise<UserSession>;
    findByRefreshToken(refreshToken: string): Promise<UserSession | null>;
    findBySessionToken(sessionToken: string): Promise<UserSession | null>;
    findUserSessions(userId: number): Promise<UserSession[]>;
    updateLastActivity(sessionId: number): Promise<void>;
    updateRefreshToken(sessionId: number, refreshToken: string): Promise<void>;
    findByUserIdAndTokenId(userId: number, tokenId: string): Promise<UserSession | null>;
    updateRefreshTokenById(sessionId: number, refreshToken: string): Promise<void>;
    deleteSession(sessionId: number): Promise<void>;
    deleteUserSessions(userId: number, excludeSessionId?: number): Promise<void>;
    deleteExpiredSessions(): Promise<void>;
}
