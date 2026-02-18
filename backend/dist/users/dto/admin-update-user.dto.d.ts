import { Role } from '../../common/enums/role.enum';
export declare class AdminUpdateUserDto {
    name?: string;
    email?: string;
    role?: Role;
    blocked?: boolean;
}
