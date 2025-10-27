import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersService {
    private usersRepository;
    constructor(usersRepository: Repository<User>);
    create(createUserDto: CreateUserDto): Promise<User>;
    findByEmail(email: string): Promise<User | null>;
    findByUsername(username: string): Promise<User | null>;
    findById(id: number): Promise<User>;
    update(id: number, updateUserDto: UpdateUserDto): Promise<User>;
    validatePassword(user: User, password: string): Promise<boolean>;
    updateLastSeen(id: number): Promise<void>;
    enableTwoFactor(id: number, secret: string): Promise<void>;
    disableTwoFactor(id: number): Promise<void>;
    updatePassword(id: number, newPassword: string): Promise<void>;
}
