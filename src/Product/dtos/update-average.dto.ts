import { IsNumber, Min, Max, IsNotEmpty } from 'class-validator';

export class UpdateAverageRatingDto {
  @IsNumber()
  @Min(0)
  @Max(5)
  @IsNotEmpty()
  average: number;
}
