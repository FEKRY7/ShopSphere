import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from "@nestjs/jwt";
import { CategoryController } from './category.controller';
import { CategoryService } from './category.service';
import { Category, CategorySchema } from './category.schema';
import { CloudinaryModule } from 'src/Cloudinary/cloudinary.module';


@Module({
  controllers: [CategoryController],
  providers: [
    CategoryService,
  ],
  exports: [CategoryService],
  imports: [
    MongooseModule.forFeature([
      { name: Category.name, schema: CategorySchema },      
    ]),
    CloudinaryModule,
    JwtModule
  ],
})
export class CategoryModule {}
