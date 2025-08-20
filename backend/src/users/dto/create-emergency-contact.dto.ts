import { IsString, IsNotEmpty, IsBoolean, IsOptional, MaxLength, IsPhoneNumber } from 'class-validator';

export class CreateEmergencyContactDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  contactName: string;

  @IsPhoneNumber('TW')
  contactPhone: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}
