import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsBoolean,
  IsArray,
  IsMongoId,
  IsDate,
} from 'class-validator';
import { Type } from 'class-transformer';

class DimensionsDto {
  @IsNumber()
  @Type(() => Number)
  length: number;

  @IsNumber()
  @Type(() => Number)
  width: number;

  @IsNumber()
  @Type(() => Number)
  height: number;
}

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name: string;


  @IsNotEmpty()
  price: number;


  @IsNotEmpty()
  quantity: number;

  @IsOptional()
  isExpirable?: boolean;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  expiryDate?: Date;


  @IsOptional()
  shippable?: boolean;


  @IsOptional()
  weight?: number;

  @IsString()
  @IsOptional()
  description?: string;

  @IsMongoId()
  category: string;

  @IsMongoId()
  subCategory: string;


  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @IsString()
  @IsOptional()
  sku?: string;


  @IsOptional()
  discountPercentage?: number;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  discountExpiresAt?: Date;

  @IsOptional()
  @Type(() => DimensionsDto)
  dimensions?: DimensionsDto;

}
