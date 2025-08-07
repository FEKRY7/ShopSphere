import { IsString, IsNotEmpty, IsNumber, Min, Max } from 'class-validator';

export class CreateReviewDto {
  @IsString()
  @IsNotEmpty({ message: 'Comment is required' })
  comment: string;

  @IsNumber({}, { message: 'Rating must be a number' })
  @Min(1, { message: 'Minimum rating is 1' })
  @Max(5, { message: 'Maximum rating is 5' })
  rating: number;

  @IsString()
  @IsNotEmpty({ message: 'Product ID is required' })
  productId: string;
}
