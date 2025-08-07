// create-coupon.dto.ts
import { IsString, IsDateString, IsNumber, Min, Max, IsOptional } from 'class-validator';

export class CreateCouponDto {

  @IsOptional()
  @IsString()
  code: string;

  @IsNumber()
  @Min(1)
  @Max(100)
  discountPercentage: number;

  @IsDateString()
  expirationDate: string;

}
