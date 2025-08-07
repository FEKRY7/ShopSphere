import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from './product.schema';
import { CreateProductDto } from './dtos/create-product.dto';
import { QuantityDto } from './dtos/quantity-Product.dto';
import { UpdateAverageRatingDto } from './dtos/update-average.dto';
import { CloudinaryService } from 'src/Cloudinary/cloudinary.service';
import { Brand, BrandDocument } from 'src/Brand/brand.schema';
import { Category, CategoryDocument } from 'src/Category/category.schema';
import { SubCategory, SubCategoryDocument } from 'src/SubCategory/subCategory.schema';
import { JWTPayloadType } from 'src/untils/types';

@Injectable()
export class ProductService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(Brand.name) private brandModel: Model<BrandDocument>,
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
    @InjectModel(SubCategory.name) private subCategoryModel: Model<SubCategoryDocument>,
    private readonly cloudinaryService: CloudinaryService,
  ) { }

  public async createProduct(
    brandId: string,
    createProductDto: CreateProductDto,
    payload: JWTPayloadType,
    imageUrl: Express.Multer.File,
    gallery: Express.Multer.File[],
  ): Promise<Product> {
    const category = await this.categoryModel.findById(createProductDto.category);
    if (!category) {
      throw new NotFoundException("This Category is not found")
    }

    const subCategory = await this.subCategoryModel.findById(createProductDto.subCategory);
    if (!subCategory) {
      throw new NotFoundException("This Subcategory is not found")
    }

    const brand = await this.brandModel.findById(brandId);
    if (!brand) {
      throw new NotFoundException("This brand doesn't exist")
    }

    const uploadResult = await this.cloudinaryService.uploadProductImageUrl(payload, imageUrl);

    let formattedImages = [];
    if (gallery.length > 0) {
      const imagesUploadResults = await this.cloudinaryService.uploadMultipleGalleryImages(
        payload,
        gallery,
      );

      formattedImages = imagesUploadResults.map((result) => ({
        secure_url: result.secure_url,
        public_id: result.public_id,
      }));
    }

    const product = new this.productModel({
      ...createProductDto,
      user: payload._id,
      imageUrl: {
        secure_url: uploadResult.secure_url,
        public_id: uploadResult.public_id,
      },
      gallery: formattedImages,
    });
    return await product.save();
  }

  public async findAll(): Promise<Product[]> {
    return await this.productModel.find().exec();
  }

  public async findById(id: string): Promise<ProductDocument> {
    const product = await this.productModel.findById(id).exec();
    if (!product) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }
    return product;
  }

  public async delete(id: string, payload: JWTPayloadType): Promise<{ message: string }> {
    const result = await this.productModel.findById(id).exec();

    if (!result) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }

    // Optional: check if the user is the creator
    if (result.user.toString() !== payload._id.toString()) {
      throw new ForbiddenException('You are not authorized to delete this product.');
    }

    // 1. Delete main image from Cloudinary
    if (result.imageUrl?.public_id) {
      await this.cloudinaryService.destroyImage(result.imageUrl.public_id);
    }

    // 2. Delete gallery images from Cloudinary
    if (result.gallery?.length) {
      await Promise.all(
        result.gallery.map(async (image: any) => {
          if (image.public_id) {
            await this.cloudinaryService.destroyImage(image.public_id);
          }
        }),
      );
    }

    // 3. Delete the product from the database
    await this.productModel.findByIdAndDelete(id);

    return { message: 'Product deleted successfully.' };
  }


  public isExpired(product: Product): boolean {
    if (!product.isExpirable || !product.expiryDate) return false;
    return new Date() > new Date(product.expiryDate);
  }

  public async decreaseStock(productId: string, quantityDto: QuantityDto): Promise<Product> {
    const { quantity } = quantityDto;
    const product = await this.findById(productId);

    if (this.isExpired(product)) {
      throw new BadRequestException(`${product.name} is expired`);
    }

    if (product.quantity < quantity) {
      throw new BadRequestException(
        `Not enough stock for ${product.name}. Available: ${product.quantity}`,
      );
    }

    product.quantity -= quantity;
    product.sold += quantity; 

    await product.save();
    return product;
  }


  public async updateAverageRating(
    productId: string,
    updateAverageRatingDto: UpdateAverageRatingDto
  ) {
    const { average } = updateAverageRatingDto
    const updated = await this.productModel.findByIdAndUpdate(
      productId,
      { averageRating: average },
      { new: true },
    );

    if (!updated) {
      throw new NotFoundException('Product not found');
    }

    return updated;
  }
}  