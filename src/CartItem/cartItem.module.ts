import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CartItemController } from './cartItem.controller';
import { CartItemService } from './cartItem.service';
import { CartItem, CartItemSchema } from './cartItem.schema';
import { ProductModule } from 'src/Product/product.module';
import { JwtModule } from "@nestjs/jwt";

@Module({
  controllers: [CartItemController],
  providers: [
    CartItemService,
  ],
  exports: [CartItemService],
  imports: [
    MongooseModule.forFeature([
      { name: CartItem.name, schema: CartItemSchema },
    ]),
    ProductModule,
    JwtModule
  ],
})
export class CartItemModule {}
