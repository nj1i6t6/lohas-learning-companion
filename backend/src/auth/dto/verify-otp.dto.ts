import { IsString, IsPhoneNumber } from 'class-validator';

export class VerifyOtpDto {
  @IsPhoneNumber('TW')
  phoneNumber: string;

  @IsString()
  otpCode: string;
}
