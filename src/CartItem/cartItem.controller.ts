import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { CartItemService } from './cartItem.service';
import { AddCartItemDto } from './dtos/create-cartItem.dto';
import { CurrentUser } from 'src/Users/decorators/current-user.decorator';
import { JWTPayloadType } from 'src/untils/types';
import { AuthGuard } from 'src/guards/auth.guard';
import { UpdateCartItemDto } from './dtos/update-cartItem.dto';

@UseGuards(AuthGuard)
@Controller('/api/cartItem')
export class CartItemController {
  constructor(private readonly cartItemService: CartItemService) { }

  // POST: /api/cartItem
  @Post()
  public async AddItem(
    @Body() addCartItemDto: AddCartItemDto,
    @CurrentUser() payload: JWTPayloadType,
  ) {
    return await this.cartItemService.addItem(addCartItemDto,payload);
  }

  // GET: /api/cartItem/items
  @Get('items')
  public async GetItems(@CurrentUser() payload: JWTPayloadType) {
    return await this.cartItemService.getItems(payload);
  }

  // PUT: /api/cartItem
  @Put()
  public async UpdateItemQuantity(
    @Body() updateCartItemDto:UpdateCartItemDto,
    @CurrentUser() payload: JWTPayloadType,
  ) {
    return await this.cartItemService.updateItemQuantity(payload,updateCartItemDto);
  }

  // DELETE: /api/cartItem/:productId
  @Delete(':productId')
  public async DeleteItem(
    @Param('productId') productId: string,
    @CurrentUser() payload: JWTPayloadType,
  ) {
    return await this.cartItemService.deleteItem(payload,productId);
  }

  // DELETE: /api/cartItem/clear
  @Delete('clear')
  public async ClearCart(@CurrentUser() payload: JWTPayloadType) {
    return await this.cartItemService.clearCart(payload);
  }


  // GET: /api/cartItem/empty
  @Get('empty')
  public async IsEmpty(@CurrentUser() payload: JWTPayloadType) {
    return await this.cartItemService.isEmpty(payload);
  }

}
