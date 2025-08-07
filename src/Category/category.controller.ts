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
import { CategoryService } from './category.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateCategoryDto } from './dtos/create-category.dto';
import { UpdateCategoryDto } from './dtos/update-category.dto';

@UseGuards(AuthGuard)
@Controller('/api/category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) { }

  // POST: /api/category
  @Post()
  @UseInterceptors(FileInterceptor('category-image'))
  public async AddCategory(
    @Body() createCategoryDto: CreateCategoryDto,
    @CurrentUser() payload: JWTPayloadType,
    @UploadedFile() image: Express.Multer.File,
  ) {
    return await this.categoryService.addCategory(createCategoryDto, payload, image);
  }

  // PUT: /api/category/update/:categoryId
  @Put('update/:categoryId')
  @UseInterceptors(FileInterceptor('category-image'))
  public async UpdateCategory(
    @Param('categoryId') categoryId: string,
    @CurrentUser() payload: JWTPayloadType,
    @UploadedFile() image: Express.Multer.File,
    @Body() updateCategoryDto: UpdateCategoryDto
  ) {
    return await this.categoryService.updateCategory(categoryId, updateCategoryDto, payload, image);
  }

  // DELETE: /api/category/delete/:categoryId
  @Delete('delete/:categoryId')
  public async DeleteCategory(
    @Param('categoryId') categoryId: string,
  ) {
    return await this.categoryService.deleteCategory(categoryId);
  }

  // GET: /api/category
  @Get()
  public async GetCategorys() {
    return await this.categoryService.getAllCategories();
  }
}
