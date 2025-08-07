// import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
// import { Document, Types } from 'mongoose';

// export type CustomerDocument = Customer & Document;

// @Schema({ timestamps: true })
// export class Customer {
//   @Prop({ required: true })
//   name: string;

//   @Prop({ required: true })
//   balance: number;

//   @Prop({ type: Types.ObjectId, ref: 'User' })
//   user: Types.ObjectId;
// }

// export const CustomerSchema = SchemaFactory.createForClass(Customer);


import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Types } from 'mongoose';
import { LevelType } from 'src/untils/enums';

export type CustomerDocument = Customer & Document;

@Schema({ timestamps: true })
export class Customer {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  phone: string;

  @Prop({ required: true })
  balance: number;

  @Prop({ default: 0 })
  loyaltyPoints: number;

  @Prop({ default: 0 })
  totalSpent: number;

  @Prop({ default: LevelType.NORMAL })
  level: LevelType;

  @Prop()
  lastPurchaseDate?: Date;


  @Prop()
  notes?: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  user: Types.ObjectId;

}

export const CustomerSchema = SchemaFactory.createForClass(Customer);
