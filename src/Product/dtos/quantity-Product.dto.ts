import { IsNumber, IsNotEmpty } from 'class-validator';

export class QuantityDto {
  @IsNumber()
  @IsNotEmpty()
  quantity: number;
}
