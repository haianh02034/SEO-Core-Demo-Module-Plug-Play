import { User } from '../../users/entities/user.entity';
export declare class UserSession {
    id: number;
    user_id: number;
    session_token: string;
    refresh_token: string;
    tokenId: string;
    device_info: any;
    ip_address: string;
    user_agent: string;
    expires_at: Date;
    created_at: Date;
    last_activity_at: Date;
    user: User;
}
