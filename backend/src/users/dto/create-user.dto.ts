import { IsString, IsOptional, IsArray, IsEnum, MinLength, MaxLength, IsPhoneNumber } from 'class-validator';
import { UserRole } from '../user.entity';

export class CreateUserDto {
  @IsPhoneNumber('TW')
  phoneNumber: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  nickname?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  fullName?: string;

  @IsOptional()
  @IsString()
  profilePictureUrl?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  interests?: string[];

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;
}
