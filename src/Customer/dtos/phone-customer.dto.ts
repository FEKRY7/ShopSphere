import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class PhoneCustomerDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^01[0-2,5]{1}[0-9]{8}$/, {
    message: 'Phone number must be a valid Egyptian mobile number',
  })
  phone: string;
}
