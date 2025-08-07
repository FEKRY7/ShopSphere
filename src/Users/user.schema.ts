import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { StatusType, UserType } from '../untils/enums';

export type UserDocument = User & Document;


@Schema({ timestamps: true })
export class User {

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop()
  password: string;

  @Prop()
  phone: string;

  @Prop()
  age: number;

  @Prop({ default: false })
  confirmEmail: boolean;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop({ required: true, enum: UserType, default: UserType.USER })
  role: string;

  @Prop({ enum: StatusType, default: StatusType.OFFLINE })
  status: string;

  @Prop({ type: { OTPCode: String, expireDate: Date } })
  OTP: { OTPCode: string; expireDate: Date };

  @Prop({ default: 0 })
  OTPNumber: number;

  @Prop()
  avatar: string;

}

export const UserSchema = SchemaFactory.createForClass(User);