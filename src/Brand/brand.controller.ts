import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from 'src/guards/auth.guard';
import { JWTPayloadType } from 'src/untils/types';
import { CurrentUser } from 'src/Users/decorators/current-user.decorator';
import { BrandService } from './brand.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateBrandDto } from './dtos/create-brand.dto';
import { UpdateBrandDto } from './dtos/update-brand.dto';

@UseGuards(AuthGuard)
@Controller('/api/brand')
export class BrandController {
  constructor(private readonly brandService: BrandService) { }

  // POST: /api/brand/:categoryId
  @Post(':categoryId')
  @UseInterceptors(FileInterceptor('brand-logo'))
  public async AddBrand(
    @Param('categoryId') categoryId: string,
    @CurrentUser() payload: JWTPayloadType,
    @UploadedFile() logo: Express.Multer.File,
    @Body() createBrandDto: CreateBrandDto
  ) {
    return await this.brandService.createBrand(categoryId, payload, logo, createBrandDto);
  }

  // PUT: /api/brand/update/:brandId
  @Put('update/:brandId')
  @UseInterceptors(FileInterceptor('brand-logo'))
  public async UpdateBrand(
    @Param('brandId') brandId: string,
    @CurrentUser() payload: JWTPayloadType,
    @UploadedFile() logo: Express.Multer.File,
    @Body() updateBrandDto: UpdateBrandDto
  ) {
    return await this.brandService.updateBrand(brandId, payload, logo, updateBrandDto);
  }

  // DELETE: /api/brand/delete/:brandId
  @Delete('delete/:brandId')
  public async DeleteBrand(
    @Param('brandId') brandId: string,
    @CurrentUser() payload: JWTPayloadType,
  ) {
    return await this.brandService.deleteBrand(brandId, payload);
  }

  // GET: /api/brand
  @Get()
  public async GetBrands() {
    return await this.brandService.getBrands();
  }

  // GET: /api/brand/category/:categoryId
  @Get('category/:categoryId')
  public async GetBrandsByCategory(@Param('categoryId') categoryId: string) {
    return await this.brandService.getBrandsByCategory(categoryId);
  }
}
