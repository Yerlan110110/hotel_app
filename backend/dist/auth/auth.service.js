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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bcrypt = require("bcrypt");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const user_entity_1 = require("../users/user.entity");
let AuthService = class AuthService {
    constructor(usersRepo, jwtService, config) {
        this.usersRepo = usersRepo;
        this.jwtService = jwtService;
        this.config = config;
    }
    async register(dto) {
        const existing = await this.usersRepo.findOne({ where: { email: dto.email } });
        if (existing)
            throw new common_1.BadRequestException('Email already in use');
        const passwordHash = await bcrypt.hash(dto.password, 10);
        const user = this.usersRepo.create({ email: dto.email, name: dto.name, passwordHash });
        await this.usersRepo.save(user);
        return this.issueTokens(user);
    }
    async login(dto) {
        const user = await this.usersRepo.findOne({ where: { email: dto.email } });
        if (!user)
            throw new common_1.UnauthorizedException('Email not found');
        const ok = await bcrypt.compare(dto.password, user.passwordHash);
        if (!ok)
            throw new common_1.UnauthorizedException('Invalid password');
        if (user.blocked)
            throw new common_1.UnauthorizedException('User is blocked');
        return this.issueTokens(user);
    }
    async changePassword(userId, dto) {
        const user = await this.usersRepo.findOne({ where: { id: userId } });
        if (!user)
            throw new common_1.UnauthorizedException();
        const ok = await bcrypt.compare(dto.oldPassword, user.passwordHash);
        if (!ok)
            throw new common_1.UnauthorizedException('Invalid credentials');
        user.passwordHash = await bcrypt.hash(dto.newPassword, 10);
        await this.usersRepo.save(user);
        return { message: 'Password updated' };
    }
    async refresh(refreshToken) {
        try {
            const payload = await this.jwtService.verifyAsync(refreshToken, {
                secret: this.config.get('JWT_REFRESH_SECRET'),
            });
            const user = await this.usersRepo.findOne({ where: { id: Number(payload.sub) } });
            if (!user)
                throw new common_1.UnauthorizedException();
            return this.issueTokens(user);
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
    }
    async logout() {
        return { message: 'Logged out' };
    }
    issueTokens(user) {
        const accessExpires = (this.config.get('JWT_ACCESS_EXPIRES') || '15m');
        const refreshExpires = (this.config.get('JWT_REFRESH_EXPIRES') || '7d');
        const accessToken = this.jwtService.sign({ email: user.email, role: user.role }, { subject: String(user.id), expiresIn: accessExpires });
        const refreshToken = this.jwtService.sign({ email: user.email, role: user.role }, {
            subject: String(user.id),
            expiresIn: refreshExpires,
            secret: this.config.get('JWT_REFRESH_SECRET'),
        });
        return { accessToken, refreshToken };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map