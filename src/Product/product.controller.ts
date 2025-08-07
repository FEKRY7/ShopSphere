import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dtos/create-product.dto';
import { QuantityDto } from './dtos/quantity-Product.dto';
import { UpdateAverageRatingDto } from './dtos/update-average.dto';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from 'src/Users/decorators/current-user.decorator';
import { JWTPayloadType } from 'src/untils/types';
import { AuthGuard } from 'src/guards/auth.guard';
import { validateOrReject } from 'class-validator';
import { plainToInstance } from 'class-transformer'; 


@UseGuards(AuthGuard)
@Controller('/api/product')
export class ProductController {
  constructor(private readonly productService: ProductService) { }

  // POST: /api/product/:brandId

@Post(':brandId')
@UseInterceptors(
  FileFieldsInterceptor([
    { name: 'imageUrl', maxCount: 1 },
    { name: 'gallery', maxCount: 4 },
  ]),
)
public async CreateProduct(
  @Param('brandId') brandId: string,
  @Body() body: any,
  @CurrentUser() payload: JWTPayloadType,
  @UploadedFiles()
  files: {
    imageUrl?: Express.Multer.File[];
    gallery?: Express.Multer.File[];
  },
) {
  const imageUrl = files.imageUrl?.[0];
  const gallery = files.gallery || [];

  // ✅ Parse `dimensions` if it exists and is a string
  if (typeof body.dimensions === 'string') {
    try {
      body.dimensions = JSON.parse(body.dimensions);
    } catch (error) {
      throw new BadRequestException('Invalid JSON format for dimensions');
    }
  }

  // ✅ Transform body into a validated DTO
  const createProductDto = plainToInstance(CreateProductDto, body);
  await validateOrReject(createProductDto); // Ensures all decorators are applied

  return this.productService.createProduct(
    brandId,
    createProductDto,
    payload,
    imageUrl,
    gallery,
  );
}


  // GET: /api/product
  @Get()
  public async FindAllProduct() {
    return await this.productService.findAll();
  }

  // GET: /api/product/:Id
  @Get(':id')
  public async FindProductById(@Param('id') id: string) {
    return await this.productService.findById(id);
  }


  // DELETE: /api/product/:Id
  @Delete(':id')
  public async DeleteProduct(
    @Param('id') id: string,
    @CurrentUser() payload: JWTPayloadType,
  ) {
    return await this.productService.delete(id,payload);
  }


  // PATCH: /api/product/:ProductId
  @Patch(':ProductId')
  public async DecreaseBalance(
    @Param('ProductId') ProductId: string,
    @Body() quantityDto: QuantityDto
  ) {
    return await this.productService.decreaseStock(ProductId, quantityDto)
  }


  // PATCH: /api/product/:id/average-rating
  @Patch(':id/average-rating')
  public async updateAverage(
    @Param('id') productId: string,
    @Body() updateAverageRatingDto: UpdateAverageRatingDto,
  ) {
    return this.productService.updateAverageRating(productId, updateAverageRatingDto);
  }

}

