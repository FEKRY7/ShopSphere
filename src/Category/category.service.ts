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
import { Category, CategoryDocument } from './category.schema';
import { CreateCategoryDto } from './dtos/create-category.dto';
import { CloudinaryService } from 'src/Cloudinary/cloudinary.service';
import { UpdateCategoryDto } from './dtos/update-category.dto';


@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
    private readonly cloudinaryService: CloudinaryService,
  ) { }
  public async addCategory(
    createCategoryDto: CreateCategoryDto,
    payload: JWTPayloadType,
    image: Express.Multer.File,
  ) {
    const { name } = createCategoryDto;

    if (!image) {
      throw new BadRequestException('Category image is required.');
    }

    const userId = new Types.ObjectId(payload._id);
  
    // Upload image to Cloudinary
    const uploadResult = await this.cloudinaryService.uploadCategoryImage(payload, image);

    const category = await this.categoryModel.create({
      name,
      user: userId,
      image: {
        secure_url: uploadResult.secure_url,
        public_id: uploadResult.public_id,
      },
    });

    return {
      message: 'Category created successfully.',
      category,
    };
  }

  public async updateCategory(
    categoryId: string,
    updateCategoryDto: UpdateCategoryDto,
    payload: JWTPayloadType,
    image?: Express.Multer.File,
  ) {
    const { name } = updateCategoryDto

    const category = await this.categoryModel.findById(categoryId)
    if (!category) {
      throw new NotFoundException(`Category with ID ${categoryId} was not found.`);
    }

    // Optional: check if the user is the creator
    if (category.user.toString() !== payload._id.toString()) {
      throw new ForbiddenException('You are not authorized to delete this category.');
    }

    // Optional image upload
    let newImage = null;
    if (image) {
      // Delete old image from Cloudinary
      if (category.image?.public_id) {
        await this.cloudinaryService.destroyImage(category.image.public_id);
      }

      // Upload new image
      const uploadResult = await this.cloudinaryService.uploadCategoryImage(payload, image);
      if (!uploadResult?.secure_url || !uploadResult?.public_id) {
        throw new InternalServerErrorException('Failed to upload new image to Cloudinary.');
      }

      newImage = {
        secure_url: uploadResult.secure_url,
        public_id: uploadResult.public_id,
      };
    }

    // Prepare updated fields
    const updatedFields: any = {
      ...(name && { name }),
      ...(newImage && { image: newImage }),
    };

    // Update category
    const UpdateCategory = await this.categoryModel.findByIdAndUpdate(categoryId, updatedFields, { new: true });

    return {
      message: 'Category updated successfully.',
      UpdateCategory,
    };
  }

  public async deleteCategory(categoryId: string) {
    const category = await this.categoryModel.findById(categoryId)
    if (!category) {
      throw new NotFoundException(`Category with ID ${categoryId} was not found.`);
    }

    // 1. Delete image from Cloudinary
    if (category.image?.public_id) {
      await this.cloudinaryService.destroyImage(category.image.public_id);
    }

    await this.categoryModel.findByIdAndDelete(categoryId);

    return {
      message: 'Category deleted successfully.',
      categoryId,
    };
  }

  public async getAllCategories() {
    const results = await this.categoryModel.find().populate("subCategory")
    return {
      message: 'Categories retrieved successfully.',
      results
    };
  }
}
