import { Module } from '@nestjs/common';
import { ShippingService } from './shipping.service';

@Module({
  controllers: [],
  providers: [
    ShippingService,
  ],
  exports: [ShippingService],
  imports: [],
})
export class ShippingModule { }
