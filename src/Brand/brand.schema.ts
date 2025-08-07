import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import slugify from 'slugify';
import { UpdateQuery } from 'mongoose';

export type BrandDocument = Brand & Document;

@Schema({ timestamps: true })
export class Brand {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop({ unique: true })
  slug: string;

  @Prop({
    type: { secure_url: String, public_id: String },
    default: null,
  })
  logo: {
    secure_url: string;
    public_id: string;
  };

  @Prop()
  description?: string;


  @Prop({ type: Types.ObjectId, ref: 'User' })
  user: Types.ObjectId;
}


export const BrandSchema = SchemaFactory.createForClass(Brand);


BrandSchema.pre<BrandDocument>('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});


BrandSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate() as UpdateQuery<Brand>;

  if (update?.name) {
    const newSlug = slugify(update.name, { lower: true, strict: true });
    this.setUpdate({ ...update, slug: newSlug });
  }

  next();
});
