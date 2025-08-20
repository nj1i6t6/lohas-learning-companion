import { IsString, IsOptional, IsPhoneNumber, MinLength } from 'class-validator';

export class LoginDto {
  @IsPhoneNumber('TW')
  phoneNumber: string;

  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @IsOptional()
  @IsString()
  otpCode?: string;
}
