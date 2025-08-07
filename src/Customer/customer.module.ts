import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CustomerController } from './customer.controller';
import { CustomerService } from './customer.service';
import { Customer, CustomerSchema } from './customer.schema';
import { JwtModule } from "@nestjs/jwt";


@Module({
  controllers: [CustomerController],
  providers: [
    CustomerService,
  ],
  exports: [CustomerService],
  imports: [
    MongooseModule.forFeature([
      { name: Customer.name, schema: CustomerSchema },
    ]),
    JwtModule
  ],
})
export class CustomerModule {}
