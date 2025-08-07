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
import { SubCategoryService } from './subCategory.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateSubCategoryDto } from './dtos/create-subCategory.dto';
import { UpdateSubCategoryDto } from './dtos/update-subCategory.dto';

@UseGuards(AuthGuard)
@Controller('/api/subCategory')
export class SubCategoryController {
  constructor(private readonly subCategoryService: SubCategoryService) { }

  // POST: /api/subCategory/:categoryId
  @Post(':categoryId')
  @UseInterceptors(FileInterceptor('subCategory-image'))
  public async AddSubCategory(
    @Param('categoryId') categoryId: string,
    @Body() createSubCategoryDto: CreateSubCategoryDto,
    @CurrentUser() payload: JWTPayloadType,
    @UploadedFile() image: Express.Multer.File,
  ) {
    return await this.subCategoryService.addSubcategory(categoryId, createSubCategoryDto, payload, image);
  }

  // PUT: /api/subCategory/update/:subCategoryId
  @Put('update/:subCategoryId')
  @UseInterceptors(FileInterceptor('subCategory-image'))
  public async UpdateSubCategory(
    @Param('subCategoryId') subCategoryId: string,
    @CurrentUser() payload: JWTPayloadType,
    @UploadedFile() image: Express.Multer.File,
    @Body() updateSubCategoryDto: UpdateSubCategoryDto
  ) {
    return await this.subCategoryService.updateSubcategory(subCategoryId, updateSubCategoryDto, payload, image);
  }

  // DELETE: /api/subCategory/delete/:categoryId/:subCategoryId
  @Delete('delete/:categoryId/:subCategoryId')
  public async DeleteSubCategory(
    @Param('categoryId') categoryId: string,
    @Param('subCategoryId') subCategoryId: string,
    @CurrentUser() payload: JWTPayloadType,
  ) {
    return await this.subCategoryService.deleteSubcategory(categoryId, subCategoryId, payload);
  }

  //GET: /api/subCategory/:categoryId
  @Get(':categoryId')
  async getAllSubcategories(@Param('categoryId') categoryId: string) {
    return this.subCategoryService.getAllSubcategories(categoryId);
  }

}
