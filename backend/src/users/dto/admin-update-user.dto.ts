import { IsBoolean, IsEmail, IsOptional, IsString } from 'class-validator';
import { Role } from '../../common/enums/role.enum';

export class AdminUpdateUserDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  role?: Role;

  @IsOptional()
  @IsBoolean()
  blocked?: boolean;
}
