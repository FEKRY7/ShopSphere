import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from "@nestjs/jwt";
import { SubCategoryController } from './subCategory.controller';
import { SubCategoryService } from './subCategory.service';
import { SubCategory, SubCategorySchema } from './subCategory.schema';
import { CloudinaryModule } from 'src/Cloudinary/cloudinary.module';
import { Category, CategorySchema } from 'src/Category/category.schema';


@Module({
  controllers: [SubCategoryController],
  providers: [
    SubCategoryService,
  ],
  exports: [SubCategoryService],
  imports: [
    MongooseModule.forFeature([
      { name: SubCategory.name, schema: SubCategorySchema },
      { name: Category.name, schema: CategorySchema },      
    ]),
    CloudinaryModule,
    JwtModule
  ],
})
export class SubCategoryModule {}
