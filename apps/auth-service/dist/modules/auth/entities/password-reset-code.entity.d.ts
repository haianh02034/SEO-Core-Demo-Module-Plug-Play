import { User } from '../../users/entities/user.entity';
export declare class PasswordResetCode {
    id: number;
    user_id: number;
    user: User;
    code: string;
    used: boolean;
    expires_at: Date;
    created_at: Date;
    updated_at: Date;
}
