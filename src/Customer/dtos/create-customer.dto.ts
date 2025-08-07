import {
  IsString,
  IsOptional,
  IsNumber,
  Min,
  IsNotEmpty,
  Matches,
} from 'class-validator';

export class CreateCustomerDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^01[0-2,5]{1}[0-9]{8}$/, {
    message: 'Phone number must be a valid Egyptian mobile number',
  })
  phone: string;

  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  balance: number;

  @IsString()
  @IsOptional()
  notes?: string;
}
