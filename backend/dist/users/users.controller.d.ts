import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { Role } from '../common/enums/role.enum';
import { AdminUpdateUserDto } from './dto/admin-update-user.dto';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    getProfile(req: {
        user: {
            userId: number;
        };
    }): Promise<{
        id: number;
        email: string;
        name: string;
        role: Role;
        blocked: boolean;
    }>;
    updateProfile(req: {
        user: {
            userId: number;
        };
    }, dto: UpdateProfileDto): Promise<{
        id: number;
        email: string;
        name: string;
        role: Role;
        blocked: boolean;
    }>;
    adminList(): Promise<import("./user.entity").User[]>;
    adminUpdate(id: number, dto: AdminUpdateUserDto): Promise<import("./user.entity").User>;
}
