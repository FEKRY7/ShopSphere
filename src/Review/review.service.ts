import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JWTPayloadType } from '../untils/types';
import { Review, ReviewDocument } from './review.schema';
import { ProductService } from 'src/Product/product.service';
import { CheckoutService } from 'src/Checkout/checkout.service';
import { CreateReviewDto } from './dtos/create-review.dto'
import { UpdateReviewDto } from './dtos/update-review.dto';


@Injectable()
export class ReviewService {
  constructor(
    @InjectModel(Review.name) private reviewModel: Model<ReviewDocument>,
    private readonly productService: ProductService,
    private readonly checkoutService: CheckoutService,
  ) { }

  public async createReview(
    customerId: string,
    orderId: string,
    createReviewDto: CreateReviewDto
  ) {

    const { rating, comment, productId } = createReviewDto

    // تحقق من الطلب
    const order = await this.checkoutService.findOrderById(orderId);
    if (!order || !order.customer.equals(customerId)) {
      throw new BadRequestException('Invalid order or customer');
    }

    const productInOrder = order.items.find(item => item.product.equals(productId));
    if (!productInOrder) {
      throw new BadRequestException('This product is not in the specified order');
    }

    const alreadyReviewed = await this.reviewModel.findOne({
      customer: customerId,
      order: orderId,
      product: productId,
    });

    if (alreadyReviewed) {
      throw new BadRequestException('You already reviewed this product in this order');
    }

    const review = await this.reviewModel.create({
      customer: customerId,
      order: orderId,
      product: productId,
      rating,
      comment,
    });

    // ✅ إعادة حساب متوسط التقييم
    await this.calculateAverageRating(productId);

    return review;
  }

  private async calculateAverageRating(productId: string) {
    const reviews = await this.reviewModel.find({ product: productId });
    if (reviews.length === 0) return;

    const total = reviews.reduce((sum, review) => sum + review.rating, 0);
    const average = total / reviews.length;

    // تحديث المنتج بالتقييم المتوسط الجديد
    await this.productService.updateAverageRating(productId, { average });
  }


  public async getProductReviews(productId: string) {
    return this.reviewModel
      .find({ product: productId })
      .populate('customer', 'name')
      .sort({ createdAt: -1 });
  }

  public async getCustomerReviews(customerId: string) {
    return this.reviewModel
      .find({ customer: customerId })
      .populate('product', 'name')
      .sort({ createdAt: -1 });
  }

  public async deleteReview(reviewId: string, customerId: string) {
    const review = await this.reviewModel.findById(reviewId);
    if (!review) throw new NotFoundException('Review not found');
    if (review.customer.toString() !== customerId)
      throw new BadRequestException('You can only delete your own reviews');

    await this.reviewModel.deleteOne({ _id: reviewId });
    return { message: 'Review deleted successfully' };
  }

  public async updateReview(
    reviewId: string,
    customerId: string,
    updateReviewDto: UpdateReviewDto,
  ) {

    const { rating, comment } = updateReviewDto

    const review = await this.reviewModel.findById(reviewId);

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.customer.toString() !== customerId) {
      throw new BadRequestException('You can only update your own reviews');
    }

    if (rating !== undefined) {
      if (rating < 1 || rating > 5) {
        throw new BadRequestException('Rating must be between 1 and 5');
      }
      review.rating = rating;
    }

    if (comment !== undefined) {
      review.comment = comment;
    }

    await review.save();

    return {
      message: 'Review updated successfully',
      review,
    };
  }
}
