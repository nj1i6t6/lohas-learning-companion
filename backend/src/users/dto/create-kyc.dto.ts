import { IsString, IsNotEmpty } from 'class-validator';

export class CreateKycDto {
  @IsString()
  @IsNotEmpty()
  documentFrontUrl: string;

  @IsString()
  @IsNotEmpty()
  documentBackUrl: string;
}
