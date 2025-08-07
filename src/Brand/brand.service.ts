import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { JWTPayloadType } from '../untils/types';
import { Brand, BrandDocument } from './brand.schema';
import { CreateBrandDto } from './dtos/create-brand.dto';
import { Category, CategoryDocument } from 'src/Category/category.schema';
import { CloudinaryService } from 'src/Cloudinary/cloudinary.service';
import { UpdateBrandDto } from './dtos/update-brand.dto';

@Injectable()
export class BrandService {
  constructor(
    @InjectModel(Brand.name) private brandModel: Model<BrandDocument>,
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
    private readonly cloudinaryService: CloudinaryService,
  ) { }

  public async createBrand(
    categoryId: string,
    payload: JWTPayloadType,
    logo: Express.Multer.File,
    createBrandDto: CreateBrandDto,
  ) {
    // 1. Check if logo file is provided
    if (!logo) {
      throw new BadRequestException('Brand logo image is required.');
    }

    const { name, description } = createBrandDto;

    // 2. Check if category exists
    const category = await this.categoryModel.findById(categoryId);
    if (!category) {
      throw new NotFoundException(`Category with ID ${categoryId} was not found.`);
    }

    // 3. Upload logo image to Cloudinary
    const uploadResult = await this.cloudinaryService.uploadBrandImage(payload, logo);

    if (!uploadResult?.secure_url || !uploadResult?.public_id) {
      throw new InternalServerErrorException('Failed to upload brand logo to Cloudinary.');
    }

    const userId = new Types.ObjectId(payload._id);

    // 4. Create the brand
    const brand = await this.brandModel.create({
      name,
      description,
      user: userId,
      logo: {
        secure_url: uploadResult.secure_url,
        public_id: uploadResult.public_id,
      },
    });

    // 5. Link the brand to the category
    await this.categoryModel.findByIdAndUpdate(categoryId, {
      $addToSet: { brands: brand._id },
    });

    // 6. Return success message
    return {
      message: 'Brand created successfully and linked to the category.',
      brand
    };
  }

  public async updateBrand(
    brandId: string,
    payload: JWTPayloadType,
    logo?: Express.Multer.File,
    updateBrandDto?: UpdateBrandDto,
  ) {
    const { name, description } = updateBrandDto || {};

    const brand = await this.brandModel.findById(brandId);
    if (!brand) {
      throw new NotFoundException(`Brand with ID ${brandId} was not found.`);
    }

    // Optional logo upload
    let newLogo = null;
    if (logo) {
      // Delete old logo from Cloudinary
      if (brand.logo?.public_id) {
        await this.cloudinaryService.destroyImage(brand.logo.public_id);
      }

      // Upload new logo
      const uploadResult = await this.cloudinaryService.uploadBrandImage(payload, logo);
      if (!uploadResult?.secure_url || !uploadResult?.public_id) {
        throw new InternalServerErrorException('Failed to upload new logo to Cloudinary.');
      }

      newLogo = {
        secure_url: uploadResult.secure_url,
        public_id: uploadResult.public_id,
      };
    }

    // Prepare updated fields
    const updatedFields: any = {
      ...(name && { name }),
      ...(description && { description }),
      ...(newLogo && { logo: newLogo }),
    };

    // Update brand
    const UpdateBrand = await this.brandModel.findByIdAndUpdate(brandId, updatedFields, { new: true });

    return {
      message: 'Brand updated successfully.',
      UpdateBrand,
    };
  }

  public async deleteBrand(brandId: string, payload: JWTPayloadType) {
    const brand = await this.brandModel.findById(brandId);
    if (!brand) {
      throw new NotFoundException(`Brand with ID ${brandId} was not found.`);
    }

    // Optional: check if the user is the creator
    if (brand.user.toString() !== payload._id.toString()) {
      throw new ForbiddenException('You are not authorized to delete this brand.');
    }

    // 1. Delete logo from Cloudinary
    if (brand.logo?.public_id) {
      await this.cloudinaryService.destroyImage(brand.logo.public_id);
    }

    // 2. Remove brand reference from any categories
    await this.categoryModel.updateMany(
      { brands: brand._id },
      { $pull: { brands: brand._id } }
    );

    // 3. Delete brand from DB
    await this.brandModel.findByIdAndDelete(brandId);

    return {
      message: 'Brand deleted successfully.',
      brandId,
    };
  }

  public async getBrands() {
    const brands = await this.brandModel
      .find()
      .sort({ createdAt: -1 }) // Optional: newest first
      .populate('user', 'name email'); // You can also populate category if needed

    return {
      message: 'Brands retrieved successfully.',
      count: brands.length,
      brands,
    };
  }

  public async getBrandsByCategory(categoryId: string) {
    // Check if category exists
    const category = await this.categoryModel.findById(categoryId).populate({
      path: 'brands',
      populate: {
        path: 'user',
        select: 'name email',
      },
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${categoryId} was not found.`);
    }

    // If category has no brands
    const brands = category.brands || [];

    return {
      message: 'Brands for this category retrieved successfully.',
      count: brands.length,
      brands,
    };
  }


}
