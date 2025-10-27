"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("./entities/user.entity");
const bcrypt = require("bcryptjs");
let UsersService = class UsersService {
    constructor(usersRepository) {
        this.usersRepository = usersRepository;
    }
    async create(createUserDto) {
        const existingUser = await this.usersRepository.findOne({
            where: [
                { email: createUserDto.email },
                { username: createUserDto.username },
                ...(createUserDto.phone ? [{ phone: createUserDto.phone }] : []),
            ],
        });
        if (existingUser) {
            throw new common_1.ConflictException('User with this email, username, or phone already exists');
        }
        const hashedPassword = await bcrypt.hash(createUserDto.password, 12);
        const user = this.usersRepository.create({
            ...createUserDto,
            password_hash: hashedPassword,
        });
        return await this.usersRepository.save(user);
    }
    async findByEmail(email) {
        return await this.usersRepository.findOne({ where: { email } });
    }
    async findByUsername(username) {
        return await this.usersRepository.findOne({ where: { username } });
    }
    async findById(id) {
        const user = await this.usersRepository.findOne({ where: { id } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user;
    }
    async update(id, updateUserDto) {
        await this.usersRepository.update(id, updateUserDto);
        return this.findById(id);
    }
    async validatePassword(user, password) {
        return await bcrypt.compare(password, user.password_hash);
    }
    async updateLastSeen(id) {
        await this.usersRepository.update(id, { last_seen_at: new Date() });
    }
    async enableTwoFactor(id, secret) {
        await this.usersRepository.update(id, {
            two_factor_enabled: true,
            two_factor_secret: secret,
        });
    }
    async disableTwoFactor(id) {
        await this.usersRepository.update(id, {
            two_factor_enabled: false,
            two_factor_secret: null,
        });
    }
    async updatePassword(id, newPassword) {
        const hashedPassword = await bcrypt.hash(newPassword, 12);
        await this.usersRepository.update(id, { password_hash: hashedPassword });
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], UsersService);
//# sourceMappingURL=users.service.js.map