import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { Product, ProductSchema } from './product.schema';
import { Brand, BrandSchema } from 'src/Brand/brand.schema';
import { Category, CategorySchema } from 'src/Category/category.schema';
import { SubCategory, SubCategorySchema } from 'src/SubCategory/subCategory.schema';
import { CloudinaryModule } from 'src/Cloudinary/cloudinary.module';
import { JwtModule } from "@nestjs/jwt";

@Module({
  controllers: [ProductController],
  providers: [
    ProductService,
  ],
  exports: [ProductService],
  imports: [
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: Brand.name, schema: BrandSchema },
      { name: Category.name, schema: CategorySchema },
      { name: SubCategory.name, schema: SubCategorySchema },
    ]),
    CloudinaryModule,
    JwtModule,
  ],
})
export class ProductModule {}