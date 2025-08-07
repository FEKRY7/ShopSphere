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
import { SubCategory, SubCategoryDocument } from './subCategory.schema';
import { CloudinaryService } from 'src/Cloudinary/cloudinary.service';
import { Category, CategoryDocument } from 'src/Category/category.schema';
import { CreateSubCategoryDto } from './dtos/create-subCategory.dto';
import { UpdateSubCategoryDto } from './dtos/update-subCategory.dto';


@Injectable()
export class SubCategoryService {
  constructor(
    @InjectModel(SubCategory.name) private subCategoryModel: Model<SubCategoryDocument>,
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
    private readonly cloudinaryService: CloudinaryService,
  ) { }

  public async addSubcategory(
    categoryId: string,
    createSubCategoryDto: CreateSubCategoryDto,
    payload: JWTPayloadType,
    image: Express.Multer.File,
  ) {
    const { name } = createSubCategoryDto;

    // Check if category exists
    const category = await this.categoryModel.findById(categoryId);
    if (!category) {
      throw new NotFoundException(`Category with ID ${categoryId} was not found.`);
    }

    if (!image || !image.buffer) {
      throw new BadRequestException('Subcategory image is required.');
    }

    // Upload image to Cloudinary
    const uploadResult = await this.cloudinaryService.uploadSubCategoryImage(payload, image);

    if (!uploadResult?.secure_url || !uploadResult?.public_id) {
      throw new BadRequestException('Failed to upload image to Cloudinary.');
    }

    const userId = new Types.ObjectId(payload._id);

    // Create subcategory
    const subcategory = await this.subCategoryModel.create({
      name,
      category: categoryId,
      user: userId,
      image: {
        secure_url: uploadResult.secure_url,
        public_id: uploadResult.public_id,
      },
    });

    return {
      message: 'Subcategory created successfully.',
      subcategory,
    };
  }

  public async updateSubcategory(
    subCategoryId: string,
    updateSubCategoryDto: UpdateSubCategoryDto,
    payload: JWTPayloadType,
    image?: Express.Multer.File,
  ) {
    const { name, categoryId } = updateSubCategoryDto;

    // 1. Check category existence
    const category = await this.categoryModel.findById(categoryId);
    if (!category) {
      throw new NotFoundException(`Category with ID ${categoryId} was not found.`);
    }

    // 2. Check subcategory existence and association with category
    const subCategory = await this.subCategoryModel.findOne({ _id: subCategoryId, category: categoryId });
    if (!subCategory) {
      throw new NotFoundException(`Subcategory with ID ${subCategoryId} was not found.`);
    }

    // 3. Authorization check
    if (subCategory.user.toString() !== payload._id.toString()) {
      throw new ForbiddenException('You are not authorized to update this subcategory.');
    }

    // 4. Optional image update
    let updatedImage = subCategory.image;
    if (image) {
      // Delete old image
      if (subCategory.image?.public_id) {
        await this.cloudinaryService.destroyImage(subCategory.image.public_id);
      }

      // Upload new image
      const uploadResult = await this.cloudinaryService.uploadSubCategoryImage(payload, image);
      if (!uploadResult?.secure_url || !uploadResult?.public_id) {
        throw new InternalServerErrorException('Failed to upload new image to Cloudinary.');
      }

      updatedImage = {
        secure_url: uploadResult.secure_url,
        public_id: uploadResult.public_id,
      };
    }

    // 5. Prepare update data
    const updatedData: any = {
      ...(name && { name }),
      ...(updatedImage && { image: updatedImage }),
    };

    // 6. Perform update
    const updatedSubCategory = await this.subCategoryModel.findByIdAndUpdate(subCategoryId, updatedData, { new: true });

    return {
      message: 'Subcategory updated successfully.',
      subcategory: updatedSubCategory,
    };
  }

  public async deleteSubcategory(
    categoryId: string,
    subCategoryId: string,
    payload: JWTPayloadType,
  ) {

    // 1. Check category existence
    const category = await this.categoryModel.findById(categoryId);
    if (!category) {
      throw new NotFoundException(`Category with ID ${categoryId} was not found.`);
    }

    // 2. Check subcategory existence and association with category
    const subCategory = await this.subCategoryModel.findById(subCategoryId);
    if (!subCategory) {
      throw new NotFoundException(`Subcategory with ID ${subCategoryId} was not found.`);
    }

    // 3. Authorization check
    if (subCategory.user.toString() !== payload._id.toString()) {
      throw new ForbiddenException('You are not authorized to update this subcategory.');
    }

    if (subCategory.image?.public_id) {
      await this.cloudinaryService.destroyImage(subCategory.image.public_id);
    }

    await this.subCategoryModel.findByIdAndDelete(subCategoryId);

    return {
      message: 'SubCategory deleted successfully.',
      subCategoryId,
    };
  }


  public async getAllSubcategories(categoryId: string) {
    if (!categoryId) {
      throw new BadRequestException('Category ID is required.');
    }

    const results = await this.subCategoryModel.find({ category: categoryId }).populate([
      { path: 'user', select: 'name -_id' },
      { path: 'category', select: 'name -_id' },
    ]);

    return {
      message: 'Subcategories retrieved successfully.',
      results,
    };
  }
}
