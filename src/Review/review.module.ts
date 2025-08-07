import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from "@nestjs/jwt";
import { ReviewController } from './review.controller';
import { ReviewService } from './review.service';
import { Review, ReviewSchema } from './review.schema';
import { Product, ProductSchema } from 'src/Product/product.schema';
import { Customer, CustomerSchema } from 'src/Customer/customer.schema';
import { Order, OrderSchema } from 'src/Checkout/orders.schema';
import { ProductModule } from 'src/Product/product.module';
import { CheckoutModule } from 'src/Checkout/checkout.module';


@Module({
  controllers: [ReviewController],
  providers: [
    ReviewService,
  ],
  exports: [ReviewService],
  imports: [
    MongooseModule.forFeature([
      { name: Review.name, schema: ReviewSchema },
      { name: Product.name, schema: ProductSchema },
      { name: Customer.name, schema: CustomerSchema },
      { name: Order.name, schema: OrderSchema },
    ]),
    JwtModule,
    ProductModule,
    CheckoutModule,
  ],
})
export class ReviewModule {}
