import { CreateUserDto } from '../../users/dto/create-user.dto';
import { IsString } from 'class-validator';

export class RegisterDto extends CreateUserDto {
  @IsString()
  otpCode: string;
}
