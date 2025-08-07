import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { CartItemModule } from './CartItem/cartItem.module';
import { CustomerModule } from './Customer/customer.module';
import { ProductModule } from './Product/product.module';
import { CheckoutModule } from './Checkout/checkout.module';
import { ShippingModule } from './Shipping/shipping.module';
import { UsersModule } from './Users/users.module';
import { TokenModule } from './Token/token.module';
import { CloudinaryModule } from './Cloudinary/cloudinary.module';
import { CouponModule } from './Coupon/coupon.module';
import { ReviewModule } from './Review/review.module';
import { BrandModule } from './Brand/brand.module';
import { CategoryModule } from './Category/category.module';
import { SubCategoryModule } from './SubCategory/subCategory.module';
import { PassportModule } from '@nestjs/passport';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Ensure it's available globally
      envFilePath: '.env.development', // Specify the correct path to your environment file
    }),
    MongooseModule.forRoot(process.env.MONGO_URL),
    PassportModule.register({session:true}),
    ProductModule,
    CustomerModule,
    CartItemModule,
    CheckoutModule,
    ShippingModule,
    UsersModule,
    TokenModule,
    CloudinaryModule,
    CouponModule,
    ReviewModule,
    BrandModule,
    CategoryModule,
    SubCategoryModule,
  ], 
})
export class AppModule {} 