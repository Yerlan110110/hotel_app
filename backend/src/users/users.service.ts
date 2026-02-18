import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { AdminUpdateUserDto } from './dto/admin-update-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private usersRepo: Repository<User>) {}

  async getProfile(userId: number) {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException();
    return { id: user.id, email: user.email, name: user.name, role: user.role, blocked: user.blocked };
  }

  async updateProfile(userId: number, dto: UpdateProfileDto) {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException();
    if (dto.email && dto.email !== user.email) {
      const exists = await this.usersRepo.findOne({ where: { email: dto.email } });
      if (exists) throw new BadRequestException('Email already in use');
    }
    Object.assign(user, dto);
    await this.usersRepo.save(user);
    return { id: user.id, email: user.email, name: user.name, role: user.role, blocked: user.blocked };
  }

  async adminList() {
    return this.usersRepo.find({ order: { createdAt: 'DESC' } });
  }

  async adminUpdate(userId: number, dto: AdminUpdateUserDto) {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException();
    if (dto.email && dto.email !== user.email) {
      const exists = await this.usersRepo.findOne({ where: { email: dto.email } });
      if (exists) throw new BadRequestException('Email already in use');
    }
    Object.assign(user, dto);
    return this.usersRepo.save(user);
  }
}
