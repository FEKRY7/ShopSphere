import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from "@nestjs/jwt";
import { BrandController } from './brand.controller';
import { BrandService } from './brand.service';
import { Brand, BrandSchema } from './brand.schema';
import { Category, CategorySchema } from 'src/Category/category.schema';
import { CloudinaryModule } from 'src/Cloudinary/cloudinary.module';


@Module({
  controllers: [BrandController],
  providers: [
    BrandService,
  ],
  exports: [BrandService],
  imports: [
    MongooseModule.forFeature([
      { name: Brand.name, schema: BrandSchema },
      { name: Category.name, schema: CategorySchema },      
    ]),
    CloudinaryModule,
    JwtModule
  ],
})
export class BrandModule {}
