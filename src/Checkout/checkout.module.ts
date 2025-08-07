import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Customer, CustomerSchema } from 'src/Customer/customer.schema';
import { Product, ProductSchema } from 'src/Product/product.schema';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';
import { CartItemModule } from 'src/CartItem/cartItem.module';
import { ProductModule } from 'src/Product/product.module';
import { CustomerModule } from 'src/Customer/customer.module';
import { ShippingModule } from 'src/Shipping/shipping.module';
import { Order, OrderSchema } from './orders.schema';
import { StripeService } from './stripe.service';
import { CloudinaryModule } from 'src/Cloudinary/cloudinary.module';
import { UsersModule } from 'src/Users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { MailModule } from 'src/mail/mail.module';
import { CouponModule } from 'src/Coupon/coupon.module';
import { Coupon, CouponSchema } from 'src/Coupon/coupon.schema';

@Module({
  controllers: [CheckoutController],
  providers: [
    CheckoutService,
    StripeService,
  ],
  exports: [CheckoutService],
  imports: [
    MongooseModule.forFeature([
      { name: Customer.name, schema: CustomerSchema },
      { name: Product.name, schema: ProductSchema },
      { name: Order.name, schema: OrderSchema },
      { name: Coupon.name, schema: CouponSchema }
    ]),
    CartItemModule,
    CustomerModule,
    CouponModule,
    ProductModule,
    ShippingModule,
    CloudinaryModule,
    UsersModule,
    JwtModule,
    MailModule,
  ],
})
export class CheckoutModule { }
