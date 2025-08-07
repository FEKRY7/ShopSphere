import { IsNumber, IsNotEmpty } from 'class-validator';

export class AmountDto {
  @IsNumber()
  @IsNotEmpty()
  amount: number;
}
