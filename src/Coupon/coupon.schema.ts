import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CouponDocument = Coupon & Document;

@Schema({ timestamps: true })
export class Coupon {
  @Prop({ required: true, unique: true })
  code: string;

  @Prop({ required: true })
  discountPercentage: number; // e.g., 20 for 20%

  @Prop({ required: true })
  expirationDate: Date;

  @Prop({ default: 0 })
  usageCount: number;

  @Prop({ default: 1 }) // how many times a coupon can be used
  maxUsage: number;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  user: Types.ObjectId;
}

export const CouponSchema = SchemaFactory.createForClass(Coupon);