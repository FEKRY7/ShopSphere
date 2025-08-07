import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Product } from '../Product/product.schema';
import { Customer } from '../Customer/customer.schema';
import { PaymentStatus, StatusType2 } from 'src/untils/enums';

export type OrderDocument = Order & Document;

@Schema({ timestamps: true })
export class Order {
  @Prop({ type: Types.ObjectId, ref: Customer.name, required: true })
  customer: Types.ObjectId;

  @Prop({
    type: [
      {
        product: { type: Types.ObjectId, ref: Product.name, required: true },
        quantity: { type: Number, required: true },
        price: { type: Number, required: true }, // price at time of purchase
      },
    ],
    required: true,
  })
  items: {
    product: Types.ObjectId;
    quantity: number;
    price: number;
  }[];

  @Prop({ required: true })
  subtotal: number;

  @Prop({ required: true })
  shippingFee: number;

  @Prop({ required: true })
  total: number;

  @Prop({ default: StatusType2.PENDING }) // pending, shipped, delivered, canceled
  status: string;

  @Prop({
    type: [
      {
        name: { type: String },
        quantity: { type: Number },
        weight: { type: Number }, // in grams
      },
    ],
    default: [],
  })
  shippingItems: {
    name: string;
    quantity: number;
    weight: number;
  }[];

  @Prop({
    type: {
      id: { type: Types.ObjectId, ref: 'Cupon' },
      name: { type: String },
      discount: { type: Number, min: 1, max: 100 },
    },
    default: null,
  })
  coupon?: {
    id: Types.ObjectId;
    name: string;
    discount: number;
  };

  @Prop({ type: String, required: true })
  address: string;

  @Prop({ required: true, enum: PaymentStatus })
  paymentMethod: PaymentStatus;

  @Prop({ unique: true, sparse: true, default: null })
  transactionId: string | null;

  @Prop({
    type: {
      secure_url: { type: String },
      public_id: { type: String },
    },
    default: null,
  })
  invoiceImage?: {
    secure_url: string;
    public_id: string;
  };
}

export const OrderSchema = SchemaFactory.createForClass(Order);
