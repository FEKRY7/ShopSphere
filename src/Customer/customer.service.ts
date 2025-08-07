import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateCustomerDto } from './dtos/create-customer.dto';
import { UpdateCustomerDto } from './dtos/update-customer.dto';
import { Customer, CustomerDocument } from './customer.schema';
import { AmountDto } from './dtos/amount-customer.dto';
import { PhoneCustomerDto } from './dtos/phone-customer.dto';
import { JWTPayloadType } from 'src/untils/types';

@Injectable()
export class CustomerService {
  constructor(
    @InjectModel(Customer.name) private customerModel: Model<CustomerDocument>,
  ) { }

  public async create(dto: CreateCustomerDto,payload:JWTPayloadType): Promise<Customer> {
    const { name, phone, balance, notes } = dto;

    const existingCustomer = await this.customerModel.findOne({ phone });
    if (existingCustomer) {
      throw new BadRequestException('This phone number is already in use.');
    }

    const userId = new Types.ObjectId(payload._id);

    const customer = new this.customerModel({
      name,
      phone,
      balance,
      notes,
      user: userId
    });

    return customer.save();
  }


  public async findAll(): Promise<Customer[]> {
    return this.customerModel.find().exec();
  }

  public async findById(id: string): Promise<CustomerDocument> {
    const customer = await this.customerModel.findById(id).exec();
    if (!customer) {
      throw new NotFoundException(`Customer with id ${id} not found`);
    }
    return customer;
  }

  public async findByPhone(phoneCustomerDto: PhoneCustomerDto): Promise<CustomerDocument> {
    const { phone } = phoneCustomerDto
    const customer = await this.customerModel.findOne({ phone })
    if (!customer) {
      throw new NotFoundException(`Customer with phone ${phone} not found`);
    }
    return customer;
  }

  public async update(id: string, updateDto: UpdateCustomerDto): Promise<Customer> {
    const customer = await this.customerModel.findByIdAndUpdate(id, updateDto, {
      new: true,
    }).exec();

    if (!customer) {
      throw new NotFoundException(`Customer with id ${id} not found`);
    }

    return customer;
  }

  public async delete(id: string): Promise<void> {
    const result = await this.customerModel.deleteOne({ _id: id }).exec();
    if (result.deletedCount === 0) {
      throw new NotFoundException(`Customer with id ${id} not found`);
    }
  }

  public async decreaseBalance(customerId: string, amountDto: AmountDto): Promise<Customer> {
    const { amount } = amountDto
    const customer = await this.findById(customerId);

    if (customer.balance < amount) {
      throw new BadRequestException(
        `Insufficient balance. Available: ${customer.balance}, Required: ${amount}`,
      );
    }

    customer.balance -= amount;
    await customer.save();

    return customer
  }
}
