import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from "@nestjs/jwt";
import { Coupon, CouponSchema } from './coupon.schema';
import { CouponController } from './coupon.controller';
import { CouponService } from './coupon.service';
import { MailModule } from 'src/mail/mail.module';


@Module({
  controllers: [CouponController],
  providers: [
    CouponService,
  ],
  exports: [CouponService],
  imports: [
    MongooseModule.forFeature([
      { name: Coupon.name, schema: CouponSchema },
    ]),
    JwtModule,
    MailModule,
  ],
})
export class CouponModule {}
