import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class UpdateSubCategoryDto {
  @IsString()
  @IsOptional()
  name: string;

  @IsString()
  @IsNotEmpty()
  categoryId:string
}