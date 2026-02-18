import { Repository } from 'typeorm';
import { User } from './user.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { AdminUpdateUserDto } from './dto/admin-update-user.dto';
export declare class UsersService {
    private usersRepo;
    constructor(usersRepo: Repository<User>);
    getProfile(userId: number): Promise<{
        id: number;
        email: string;
        name: string;
        role: import("../common/enums/role.enum").Role;
        blocked: boolean;
    }>;
    updateProfile(userId: number, dto: UpdateProfileDto): Promise<{
        id: number;
        email: string;
        name: string;
        role: import("../common/enums/role.enum").Role;
        blocked: boolean;
    }>;
    adminList(): Promise<User[]>;
    adminUpdate(userId: number, dto: AdminUpdateUserDto): Promise<User>;
}
