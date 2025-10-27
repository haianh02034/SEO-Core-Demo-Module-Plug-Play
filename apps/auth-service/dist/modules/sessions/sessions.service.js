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
exports.SessionsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const session_entity_1 = require("./entities/session.entity");
const UAParser = require("ua-parser-js");
let SessionsService = class SessionsService {
    constructor(sessionsRepository) {
        this.sessionsRepository = sessionsRepository;
    }
    async createSession(userId, refreshToken, tokenId, userAgent, ipAddress) {
        const parser = new UAParser(userAgent);
        const deviceInfo = {
            browser: parser.getBrowser(),
            os: parser.getOS(),
            device: parser.getDevice(),
        };
        const sessionToken = tokenId;
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        const session = this.sessionsRepository.create({
            user_id: userId,
            session_token: sessionToken,
            refresh_token: refreshToken,
            device_info: deviceInfo,
            ip_address: ipAddress,
            user_agent: userAgent,
            expires_at: expiresAt,
        });
        return await this.sessionsRepository.save(session);
    }
    async findByRefreshToken(refreshToken) {
        return await this.sessionsRepository.findOne({
            where: { refresh_token: refreshToken },
            relations: ['user'],
        });
    }
    async findBySessionToken(sessionToken) {
        return await this.sessionsRepository.findOne({
            where: { session_token: sessionToken },
            relations: ['user'],
        });
    }
    async findUserSessions(userId) {
        return await this.sessionsRepository.find({
            where: { user_id: userId },
            order: { last_activity_at: 'DESC' },
        });
    }
    async updateLastActivity(sessionId) {
        await this.sessionsRepository.update(sessionId, {
            last_activity_at: new Date(),
        });
    }
    async updateRefreshToken(sessionId, refreshToken) {
        await this.sessionsRepository.update(sessionId, {
            refresh_token: refreshToken,
        });
    }
    async findByUserIdAndTokenId(userId, tokenId) {
        const userSessions = await this.sessionsRepository.find({
            where: {
                user_id: userId,
                expires_at: (0, typeorm_2.Not)((0, typeorm_2.LessThan)(new Date())),
            },
            relations: ['user'],
        });
        const matchingSession = userSessions.find(session => session.session_token === tokenId);
        if (matchingSession) {
            return matchingSession;
        }
        return null;
    }
    async updateRefreshTokenById(sessionId, refreshToken) {
        await this.sessionsRepository.update(sessionId, {
            refresh_token: refreshToken,
            last_activity_at: new Date(),
        });
    }
    async deleteSession(sessionId) {
        await this.sessionsRepository.delete(sessionId);
    }
    async deleteUserSessions(userId, excludeSessionId) {
        const query = this.sessionsRepository.createQueryBuilder()
            .delete()
            .where('user_id = :userId', { userId });
        if (excludeSessionId) {
            query.andWhere('id != :sessionId', { sessionId: excludeSessionId });
        }
        await query.execute();
    }
    async deleteExpiredSessions() {
        await this.sessionsRepository.delete({
            expires_at: (0, typeorm_2.LessThan)(new Date()),
        });
    }
};
exports.SessionsService = SessionsService;
exports.SessionsService = SessionsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(session_entity_1.UserSession)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], SessionsService);
//# sourceMappingURL=sessions.service.js.map