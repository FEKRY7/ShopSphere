import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Types } from 'mongoose';
import slugify from 'slugify';
import { randomUUID } from 'crypto'; 

export type ProductDocument = Product & Document;

@Schema({ timestamps: true })
export class Product {
  @Prop({ required: true })
  name: string;

  @Prop({ unique: true })
  slug: string;

  @Prop()
  cloudFolder: string;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ required: true, min: 0 })
  quantity: number;

  @Prop({ default: false })
  isExpirable: boolean;

  @Prop()
  expiryDate: Date;

  @Prop({ default: false })
  shippable: boolean;

  @Prop({ default: 0 })
  weight: number;

  @Prop({ default: 0 })
  averageRating: number;

  @Prop({
    type: {
      secure_url: { type: String },
      public_id: { type: String },
    },
    default: null,
  })
  imageUrl: {
    secure_url: string;
    public_id: string;
  };

  @Prop({
    type: [
      {
        secure_url: { type: String },
        public_id: { type: String },
      },
    ],
    default: [],
  })
  gallery: {
    secure_url: string;
    public_id: string;
  }[];

  @Prop()
  description: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  user: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Brand' })
  brand: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Category' })
  category: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'SubCategory' })
  subCategory: Types.ObjectId;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ unique: true, sparse: true })
  sku: string; 

  @Prop({ default: 0 })
  sold: number;

  @Prop({ default: true })
  inStock: boolean;

  @Prop({ default: 0 })
  discountPercentage: number;

  @Prop()
  discountExpiresAt: Date;

  @Prop({
    type: {
      length: { type: Number },
      width: { type: Number },
      height: { type: Number },
    },
    default: null,
  })
  dimensions: {
    length: number;
    width: number;
    height: number;
  };
}

export const ProductSchema = SchemaFactory.createForClass(Product);

ProductSchema.pre<ProductDocument>('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
    this.cloudFolder = `${this.name}__${randomUUID().slice(0, 10)}`;
  }
  next();
});
