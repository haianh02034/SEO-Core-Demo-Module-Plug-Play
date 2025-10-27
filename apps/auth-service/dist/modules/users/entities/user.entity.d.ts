import { UserSession } from '../../sessions/entities/session.entity';
export declare enum UserStatus {
    ONLINE = "online",
    OFFLINE = "offline",
    AWAY = "away",
    BUSY = "busy"
}
export declare class User {
    id: number;
    email: string;
    phone: string;
    username: string;
    password_hash: string;
    full_name: string;
    avatar_url: string;
    status: UserStatus;
    bio: string;
    language: string;
    timezone: string;
    is_active: boolean;
    is_admin: boolean;
    two_factor_enabled: boolean;
    two_factor_secret: string;
    last_seen_at: Date;
    created_at: Date;
    updated_at: Date;
    sessions: UserSession[];
}
