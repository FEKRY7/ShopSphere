import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { CustomerService } from './customer.service';
import { CreateCustomerDto } from './dtos/create-customer.dto';
import { UpdateCustomerDto } from './dtos/update-customer.dto';
import { AmountDto } from './dtos/amount-customer.dto';
import { AuthGuard } from 'src/guards/auth.guard';
import { JWTPayloadType } from 'src/untils/types';
import { CurrentUser } from 'src/Users/decorators/current-user.decorator';
import { PhoneCustomerDto } from './dtos/phone-customer.dto';

@Controller('/api/customer')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) { }

  // POST: /api/customer
  @Post()
  @UseGuards(AuthGuard)
  public async CreateCustomer(
    @Body() createCustomerDto: CreateCustomerDto,
    @CurrentUser() payload: JWTPayloadType,
  ) {
    return await this.customerService.create(createCustomerDto,payload);
  }

  // GET: /api/customer
  @Get()
  @UseGuards(AuthGuard)
  public async FindAllCustomer() {
    return await this.customerService.findAll();
  }

  // GET: /api/customer/:Id
  @Get(':id')
  @UseGuards(AuthGuard)
  public async FindCustomerById(@Param('id') id: string) {
    return await this.customerService.findById(id);
  }

  // GET: /api/customer/phone/number
  @Get('/phone/number')
  @UseGuards(AuthGuard)
  public async FindCustomerByPhone(@Body() phoneCustomerDto: PhoneCustomerDto) {
    return await this.customerService.findByPhone(phoneCustomerDto);
  }


  // PUT: /api/customer/:Id
  @Put(':id')
  @UseGuards(AuthGuard)
  public async UpdateCustomer(
    @Param('id') id: string, 
    @Body() updateDto: UpdateCustomerDto
  ) {
    return await this.customerService.update(id, updateDto);
  }

  // DELETE: /api/customer/:Id
  @Delete(':id')
  @UseGuards(AuthGuard)
  public async Deletecustomer(@Param('id') id: string) {
    return await this.customerService.delete(id);
  }


  // PATCH: /api/customer/:customerId
  @Patch(':customerId')
  @UseGuards(AuthGuard)
  public async DecreaseBalance(
    @Param('customerId') customerId: string, 
    @Body() amountDto: AmountDto
  ) {
    return await this.customerService.decreaseBalance(customerId, amountDto);
  }
}
