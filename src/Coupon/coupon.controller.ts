import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CouponService } from './coupon.service';
import { AuthGuard } from 'src/guards/auth.guard';
import { CreateCouponDto } from './dtos/create-coupon.dto';
import { JWTPayloadType } from 'src/untils/types';
import { CurrentUser } from 'src/Users/decorators/current-user.decorator';

@UseGuards(AuthGuard)
@Controller('/api/coupon')
export class CouponController {
  constructor(private readonly couponService: CouponService) { }

  // POST: /api/coupon
  @Post()
  public async create(
    @CurrentUser() payload: JWTPayloadType,
    @Body() createCouponDto: CreateCouponDto,
  ) {
    return this.couponService.create(payload, createCouponDto);
  }

  // GET: /api/coupon/validate/:code
  @Get('validate/:code')
  public async validate(@Param('code') code: string) {
    return this.couponService.validateCoupon(code);
  }

  // POST: /api/coupon/apply/:code
  @Post('apply/:code')
  public async apply(
    @Param('code') code: string,
    @CurrentUser() payload: JWTPayloadType,
  ) {
    return this.couponService.applyCoupon(code, payload);
  }

}
