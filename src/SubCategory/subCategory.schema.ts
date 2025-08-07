import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Types } from 'mongoose';
import slugify from 'slugify';
import { UpdateQuery } from 'mongoose';

export type SubCategoryDocument = SubCategory & Document;

@Schema({ timestamps: true })
export class SubCategory {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop({ unique: true })
  slug: string;

  @Prop({
    type: { secure_url: String, public_id: String },
    default: null,
  })
  image: {
    secure_url: string;
    public_id: string;
  };

  @Prop({ type: Types.ObjectId, ref: 'User' })
  user: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Category' })
  category: Types.ObjectId;

  @Prop({ type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Brand' }] })
  brands: Types.ObjectId[];

}


export const SubCategorySchema = SchemaFactory.createForClass(SubCategory);


SubCategorySchema.pre<SubCategoryDocument>('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

SubCategorySchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate() as UpdateQuery<SubCategory>;

  if (update?.name) {
    const newSlug = slugify(update.name, { lower: true, strict: true });
    this.setUpdate({ ...update, slug: newSlug });
  }

  next();
});