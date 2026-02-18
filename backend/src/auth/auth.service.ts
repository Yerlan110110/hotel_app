import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { User } from '../users/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private usersRepo: Repository<User>,
    private jwtService: JwtService,
    private config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersRepo.findOne({ where: { email: dto.email } });
    if (existing) throw new BadRequestException('Email already in use');
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = this.usersRepo.create({ email: dto.email, name: dto.name, passwordHash });
    await this.usersRepo.save(user);
    return this.issueTokens(user);
  }

  async login(dto: LoginDto) {
    const user = await this.usersRepo.findOne({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Email not found');
    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid password');
    if (user.blocked) throw new UnauthorizedException('User is blocked');
    return this.issueTokens(user);
  }

  async changePassword(userId: number, dto: ChangePasswordDto) {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    const ok = await bcrypt.compare(dto.oldPassword, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    user.passwordHash = await bcrypt.hash(dto.newPassword, 10);
    await this.usersRepo.save(user);
    return { message: 'Password updated' };
  }

  async refresh(refreshToken: string) {
    try {
      const payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      });
      const user = await this.usersRepo.findOne({ where: { id: Number(payload.sub) } });
      if (!user) throw new UnauthorizedException();
      return this.issueTokens(user);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout() {
    return { message: 'Logged out' };
  }

  private issueTokens(user: User) {
    const accessExpires = (this.config.get<string>('JWT_ACCESS_EXPIRES') || '15m') as any;
    const refreshExpires = (this.config.get<string>('JWT_REFRESH_EXPIRES') || '7d') as any;
    const accessToken = this.jwtService.sign(
      { email: user.email, role: user.role },
      { subject: String(user.id), expiresIn: accessExpires },
    );
    const refreshToken = this.jwtService.sign(
      { email: user.email, role: user.role },
      {
        subject: String(user.id),
        expiresIn: refreshExpires,
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      },
    );
    return { accessToken, refreshToken };
  }
}
