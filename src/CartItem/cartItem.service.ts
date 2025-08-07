import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CartItem, CartItemDocument } from './cartItem.schema';
import { ProductService } from 'src/Product/product.service';
import { AddCartItemDto } from './dtos/create-cartItem.dto';
import { JWTPayloadType } from 'src/untils/types';
import { UpdateCartItemDto } from './dtos/update-cartItem.dto';

@Injectable()
export class CartItemService {
  constructor(
    @InjectModel(CartItem.name)
    private cartItemModel: Model<CartItemDocument>,
    private productService: ProductService,
  ) { }



  public async addItem(
    addCartItemDto: AddCartItemDto,
    payload: JWTPayloadType,
  ): Promise<CartItemDocument> {
    const { productId, quantity } = addCartItemDto;

    const product = await this.productService.findById(productId);

    if (this.productService.isExpired(product)) {
      throw new BadRequestException(`Product "${product.name}" is expired`);
    }

    if (product.quantity < quantity) {
      throw new BadRequestException(
        `Not enough stock for "${product.name}". Available: ${product.quantity}`,
      );
    }

    const userId = new Types.ObjectId(payload._id);
    const prodId = new Types.ObjectId(productId);

    let cartItem = await this.cartItemModel.findOne({
      user: userId,
      product: prodId,
    });

    if (cartItem) {
      cartItem.quantity += quantity;
      await cartItem.save();
    } else {
      cartItem = new this.cartItemModel({
        user: userId,
        product: prodId,
        quantity,
      });
      await cartItem.save();
    }

    return cartItem;
  }


  async getItems(payload: JWTPayloadType) {
    return this.cartItemModel.find({ user: new Types.ObjectId(payload._id) }).populate('product');
  }


  public async updateItemQuantity(
    payload: JWTPayloadType,
    updateCartItemDto: UpdateCartItemDto,
  ): Promise<CartItemDocument> {
    const { productId, newQuantity } = updateCartItemDto
    const cartItem = await this.cartItemModel.findOne({
      user: new Types.ObjectId(payload._id),
      product: new Types.ObjectId(productId),
    });

    if (!cartItem) {
      throw new BadRequestException(
        `Cart item not found for productId: ${productId} and user: ${payload._id}`,
      );
    }

    const product = await this.productService.findById(productId);

    if (this.productService.isExpired(product)) {
      throw new BadRequestException(`Product "${product.name}" is expired`);
    }

    if (newQuantity <= 0) {
      await cartItem.deleteOne();
      throw new BadRequestException('Quantity must be at least 1');
    }

    if (product.quantity < newQuantity) {
      throw new BadRequestException(
        `Not enough stock for "${product.name}". Available: ${product.quantity}`,
      );
    }

    cartItem.quantity = newQuantity;
    await cartItem.save();
    return cartItem;
  }

  public async deleteItem(
    payload: JWTPayloadType,
    productId: string,
  ): Promise<{ message: string }> {
    const result = await this.cartItemModel.deleteOne({
      user: new Types.ObjectId(payload._id),
      product: new Types.ObjectId(productId),
    });

    if (result.deletedCount === 0) {
      throw new BadRequestException('Item not found in cart.');
    }

    return { message: 'Item removed from cart successfully.' };
  }

  public async clearCart(payload: JWTPayloadType): Promise<{ message: string }> {
    await this.cartItemModel.deleteMany({ user: new Types.ObjectId(payload._id) });
    return { message: 'Cart cleared successfully' };
  }

  public async isEmpty(payload: JWTPayloadType): Promise<boolean> {
  const count = await this.cartItemModel.countDocuments({ user: new Types.ObjectId(payload._id) });
  return count === 0;
}
}
