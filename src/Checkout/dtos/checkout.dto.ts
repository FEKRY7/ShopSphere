import { IsEnum, IsOptional, IsString, IsNotEmpty } from 'class-validator';
import { PaymentStatus } from 'src/untils/enums';

export class CheckoutDto {

  @IsEnum(PaymentStatus)
  paymentMethod: PaymentStatus;

  @IsNotEmpty()
  @IsString()
  address?: string;  

  @IsOptional()
  @IsString()
  couponCode?: string;
}
