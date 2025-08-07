import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Coupon, CouponDocument } from './coupon.schema';
import { CreateCouponDto } from './dtos/create-coupon.dto';
import * as voucher from 'voucher-code-generator';
import { JWTPayloadType } from 'src/untils/types';
import { MailService } from 'src/mail/mail.service';

@Injectable()
export class CouponService {
  constructor(
    @InjectModel(Coupon.name) private couponModel: Model<CouponDocument>,
    private readonly mailService: MailService,
  ) { }

  private generateCouponCode(length = 8): string {
    const [code] = voucher.generate({
      length,
      count: 1,
      charset: voucher.charset('alphanumeric'),
      prefix: 'SALE-',
    });
    return code;
  }

  public async create(
    payload: JWTPayloadType,
    createCouponDto: CreateCouponDto,
  ): Promise<{ message: string; data: CouponDocument; emailSent: string }> {
    const { discountPercentage, expirationDate } = createCouponDto
    const code = createCouponDto.code || this.generateCouponCode();
    const user = payload._id;

    const existing = await this.couponModel.findOne({ code });
    if (existing) {
      throw new BadRequestException('Coupon code already exists.');
    }

    let emailSentMessage = 'There was an issue sending the Coupons email';
    try {
      await this.mailService.sendCouponEmail(
        payload.email,
        code,
        discountPercentage,
        expirationDate
      );
      emailSentMessage = 'Coupons email sent successfully';
    } catch (error) {
      console.error('Error sending Coupons email:', error);
    }

    const coupon = await this.couponModel.create({
      code,
      discountPercentage,
      expirationDate,
      user,
    });

    return {
      message: 'Coupon created successfully',
      data: coupon,
      emailSent: emailSentMessage
    };
  }

  public async validateCoupon(
    code: string,
  ): Promise<{ message: string; data: CouponDocument }> {
    const coupon = await this.couponModel.findOne({ code });

    if (!coupon) {
      throw new NotFoundException('Coupon not found.');
    }

    if (new Date() > coupon.expirationDate) {
      throw new BadRequestException('Coupon expired.');
    }

    if (coupon.usageCount >= coupon.maxUsage) {
      throw new BadRequestException('Coupon usage limit reached.');
    }

    return {
      message: 'Coupon is valid',
      data: coupon,
    };
  }

  public async applyCoupon(
    code: string,
    payload: JWTPayloadType,
  ): Promise<{ message: string; discountPercentage: number }> {
    const { data: coupon } = await this.validateCoupon(code);

    // Optional: Restrict usage to specific user (creator only)
    if (coupon.user && coupon.user.toString() !== payload._id) {
      throw new BadRequestException('You are not allowed to use this coupon.');
    }

    coupon.usageCount += 1;
    await coupon.save();

    return {
      message: 'Coupon applied successfully',
      discountPercentage: coupon.discountPercentage,
    };
  }
}
