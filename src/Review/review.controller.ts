import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from 'src/guards/auth.guard';
import { JWTPayloadType } from 'src/untils/types';
import { CurrentUser } from 'src/Users/decorators/current-user.decorator';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dtos/create-review.dto'
import { UpdateReviewDto } from './dtos/update-review.dto';


@Controller('/api/review')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) { }

  // POST: /api/review/:customerId/:orderId
  @Post(':customerId/:orderId')
  public async AddReview(
    @Param('customerId') customerId: string,
    @Param('orderId') orderId: string,
    @Body() createReviewDto: CreateReviewDto
  ) {
    return await this.reviewService.createReview(customerId, orderId, createReviewDto);
  }

// GET: /api/review/product/:productId
  @Get('product/:productId')
  async getProductReviews(@Param('productId') productId: string) {
    return this.reviewService.getProductReviews(productId);
  }

  // GET: /api/review/customer/:customerId
  @Get('customer/:customerId')
  async getCustomerReviews(@Param('customerId') customerId: string) {
    return this.reviewService.getCustomerReviews(customerId);
  }

  // PUT: /api/review/update/:reviewId/:customerId
  @Put('update/:reviewId/:customerId')
  async UpdateReview(
    @Param('reviewId') reviewId: string,
    @Param('customerId') customerId: string,
    @Body() updateReviewDto: UpdateReviewDto,
  ) {
    return this.reviewService.updateReview(reviewId,customerId,updateReviewDto);
  }

  // DELETE: /api/review/delete/:reviewId/:customerId
  @Delete('delete/:reviewId/:customerId')
  async DeleteReview(
    @Param('reviewId') reviewId: string,
    @Param('customerId') customerId: string
  ) {
    return this.reviewService.deleteReview(reviewId,customerId);
  }
}
