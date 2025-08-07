import { Injectable, BadRequestException } from '@nestjs/common';
import { CartItemService } from 'src/CartItem/cartItem.service';
import { ProductService } from 'src/Product/product.service';
import { CustomerService } from 'src/Customer/customer.service';
import { Order, OrderDocument } from './orders.schema';
import { ShippingService } from 'src/Shipping/shipping.service';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { LevelType, PaymentStatus, StatusType2 } from 'src/untils/enums';
import { StripeService } from './stripe.service';
import { CheckoutDto } from './dtos/checkout.dto';
import { CloudinaryService } from 'src/Cloudinary/cloudinary.service';
import { UsersService } from 'src/Users/users.service';
import { MailService } from 'src/mail/mail.service';
import { JWTPayloadType } from 'src/untils/types';
import { randomUUID } from 'crypto';
import { CouponService } from 'src/Coupon/coupon.service';
import { Coupon, CouponDocument } from 'src/Coupon/coupon.schema';

@Injectable()
export class CheckoutService {
  private readonly SHIPPING_FEE = 20;

  constructor(
    private readonly cartItemService: CartItemService,
    private readonly customerService: CustomerService,
    private readonly productService: ProductService,
    private readonly shippingService: ShippingService,
    private readonly stripeService: StripeService,
    private readonly usersService: UsersService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly mailService: MailService,
    private readonly couponService: CouponService,
    @InjectModel(Order.name)
    private readonly orderModel: Model<OrderDocument>,
  ) { }

  public async checkout(
    payload: JWTPayloadType,
    customerId: string,
    checkoutDto: CheckoutDto
  ) {
    const { paymentMethod, couponCode, address } = checkoutDto;

    let subtotal = 0;
    let discountAmount = 0;
    let appliedCoupon: {
      id: Types.ObjectId;
      name: string;
      discount: number;
    } | null = null;


    const cartItems = await this.cartItemService.getItems(payload);
    console.log('Cart items for user:', payload._id, cartItems);
    if (cartItems.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    const customer = await this.customerService.findById(customerId);

    const shippingItems: { name: string; quantity: number; weight: number }[] = [];
    let totalWeight = 0;
    const orderItems = [];

    for (const item of cartItems) {
      const productId =
        typeof item.product === 'object' ? item.product._id : item.product;
      const product = await this.productService.findById(productId.toString());

      if (this.productService.isExpired(product)) {
        throw new BadRequestException(`Product "${product.name}" is expired`);
      }

      if (product.quantity < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for "${product.name}". Available: ${product.quantity}`,
        );
      }

      const linePrice = product.price * item.quantity;
      subtotal += linePrice;

      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
      });

      if (product.shippable) {
        const totalWeightGrams = (product.weight || 0) * item.quantity;
        totalWeight += totalWeightGrams;

        shippingItems.push({
          name: product.name,
          quantity: item.quantity,
          weight: totalWeightGrams,
        });
      }
    }

    // ✅ Apply coupon after subtotal is calculated
    if (couponCode) {
      const { data } = await this.couponService.validateCoupon(couponCode);
      const coupon = data as CouponDocument;


      discountAmount = Math.round((coupon.discountPercentage / 100) * subtotal);
      subtotal -= discountAmount;

      appliedCoupon = {
        id: new Types.ObjectId(coupon._id as string),
        name: coupon.code,
        discount: coupon.discountPercentage,
      };

      await this.couponService.applyCoupon(coupon.code, payload);
    }


    const SHIPPING_FEE = this.SHIPPING_FEE ?? 20;
    const total = subtotal + SHIPPING_FEE;

    let transactionId = '';
    let clientSecret: string | undefined;

    if (paymentMethod === PaymentStatus.CARD) {
      const metadata = {
        userId: payload._id.toString(),
        customerId: customer._id.toString(),
        subtotal: subtotal.toString(),
        discount: discountAmount.toString(),
        coupon: appliedCoupon || '',
        shippingFee: SHIPPING_FEE.toString(),
        total: total.toString(),
        address,
      };

      const checkoutUrl = await this.stripeService.createCheckoutSession(total * 100, metadata);
      return {
        message: 'Redirect to Stripe Checkout',
        checkoutUrl,
      };
    }

    // ✅ Payment: cash
    if (paymentMethod === PaymentStatus.CASH) {
      if (customer.balance < total) {
        throw new BadRequestException(
          `Customer balance is insufficient. Total: ${total}, Available: ${customer.balance}`,
        );
      }

      await this.customerService.decreaseBalance(customerId, { amount: total });

      transactionId = randomUUID();
    }

    // ✅ Decrease stock
    for (const item of cartItems) {
      const productId =
        typeof item.product === 'object' ? item.product._id : item.product;
      await this.productService.decreaseStock(productId.toString(), {
        quantity: item.quantity,
      });
    }

    // ✅ Create order
    const order = await this.orderModel.create({
      customer: customer._id,
      items: orderItems,
      address,
      subtotal,
      shippingFee: SHIPPING_FEE,
      total,
      status: StatusType2.PENDING,
      paymentMethod,
      transactionId,
      shippingItems,
      coupon: appliedCoupon,
    });

    const earnedPoints = Math.floor(total * 0.01);

    customer.lastPurchaseDate = new Date();
    customer.loyaltyPoints += earnedPoints;
    customer.totalSpent += total;

    if (customer.totalSpent >= 20000) {
      customer.level = LevelType.PLATINUM;
    } else if (customer.totalSpent >= 10000) {
      customer.level = LevelType.GOLD;
    } else if (customer.totalSpent >= 5000) {
      customer.level = LevelType.SILVER;
    }
    await customer.save();


    // ✅ Log Receipt
    console.log(`\n🧾 Receipt`);
    console.log(`Customer: ${customer.name}`);
    console.log(`Subtotal: ${subtotal}`);
    console.log(`Discount: ${discountAmount}`);
    console.log(`Shipping Fee: ${SHIPPING_FEE}`);
    console.log(`Total: ${total}`);
    console.log(`Thank you for your order!\n`);

    this.shippingService.printShipmentNotice(shippingItems);
    await this.cartItemService.clearCart(payload);

    // ✅ Upload invoice image to Cloudinary
    const uploadedInvoice = await this.cloudinaryService.uploadOrderReceiptImageToCloudinary(
      order._id.toString(),
      payload.email,
      {
        customerName: customer.name,
        subtotal,
        discount: discountAmount,
        shippingFee: SHIPPING_FEE,
        total,
        shippingItems,
        orderDate: new Date(),
        address,
      },
    );

    await this.orderModel.findByIdAndUpdate(order._id, {
      invoiceImage: {
        secure_url: uploadedInvoice.secure_url,
        public_id: uploadedInvoice.public_id,
      },
    });

    let emailSentMessage = 'There was an issue sending the Invoice email';
    try {
      await this.mailService.sendInvoiceEmail(payload.email, uploadedInvoice.secure_url);
      emailSentMessage = 'Invoice email sent successfully';
    } catch (error) {
      console.error('Error sending Invoice email:', error);
    }

    return {
      message: 'Checkout completed successfully',
      order,
      emailSent: emailSentMessage,
      ...(clientSecret ? { clientSecret } : {}),
    };
  }

  public async paymentSuccess(sessionId: string) {
    if (!sessionId) {
      throw new BadRequestException('Missing session_id');
    }

    let session;
    try {
      session = await this.stripeService.retrieveSessionDetails(sessionId);
    } catch (error) {
      console.error('❌ Failed to retrieve Stripe session:', error);
      throw new BadRequestException('Invalid or expired session_id');
    }

    if (!session.metadata?.customerId || !session.metadata.total) {
      throw new BadRequestException('Incomplete session metadata');
    }

    const existingOrder = await this.orderModel.findOne({ transactionId: session.id });
    if (existingOrder) {
      return existingOrder; // Don't reprocess if already saved
    }

    const userId = session.metadata.userId;
    const customerId = session.metadata.customerId;
    const subtotal = parseFloat(session.metadata.subtotal);
    const shippingFee = parseFloat(session.metadata.shippingFee);
    const total = parseFloat(session.metadata.total);

    const discount = parseFloat(session.metadata.discount || '0');
    const couponCode = session.metadata.coupon || null;
    const address = session.metadata.address;

    const user = await this.usersService.getCurrentUser(userId);
    const customer = await this.customerService.findById(customerId);

    const cartItems = await this.cartItemService.getItems({
      _id: userId,
      email: user.email,
      role: user.role,
    });

    if (customer.balance < total) {
      throw new BadRequestException(
        `Customer balance is insufficient. Total: ${total}, Available: ${customer.balance}`,
      );
    }

    await this.customerService.decreaseBalance(customerId, { amount: total });

    const orderItems = [];
    const shippingItems: { name: string; quantity: number; weight: number }[] = [];

    for (const item of cartItems) {
      const productId =
        typeof item.product === 'object' ? item.product._id : item.product;

      const product = await this.productService.findById(productId.toString());

      if (product.quantity < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for "${product.name}". Available: ${product.quantity}, Requested: ${item.quantity}`,
        );
      }

      await this.productService.decreaseStock(productId.toString(), {
        quantity: item.quantity,
      });

      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
      });

      if (product.shippable) {
        const totalWeightGrams = (product.weight || 0) * item.quantity;
        shippingItems.push({
          name: product.name,
          quantity: item.quantity,
          weight: totalWeightGrams,
        });
      }

      const updatedProduct = await this.productService.findById(productId.toString());
      console.log(`✅ ${product.name} stock after decrease: ${updatedProduct.quantity}`);
    }

    const order = await this.orderModel.create({
      customer: customer._id,
      items: orderItems,
      subtotal,
      discount,
      coupon: couponCode,
      shippingFee,
      total,
      address,
      shippingItems,
      status: StatusType2.PENDING,
      paymentMethod: PaymentStatus.CARD,
      transactionId: session.id,
    });


    const earnedPoints = Math.floor(total * 0.01);

    customer.lastPurchaseDate = new Date();
    customer.loyaltyPoints += earnedPoints;
    customer.totalSpent += total;


    if (customer.totalSpent >= 20000) {
      customer.level = LevelType.PLATINUM;
    } else if (customer.totalSpent >= 10000) {
      customer.level = LevelType.GOLD;
    } else if (customer.totalSpent >= 5000) {
      customer.level = LevelType.SILVER;
    }
    await customer.save();


    const uploadedInvoice = await this.cloudinaryService.uploadOrderReceiptImageToCloudinary(
      order._id.toString(),
      user.email,
      {
        customerName: customer.name,
        subtotal,
        discount,
        shippingFee,
        total,
        shippingItems,
        orderDate: new Date(),
        address,
      },
    );

    await this.orderModel.findByIdAndUpdate(order._id, {
      invoiceImage: {
        secure_url: uploadedInvoice.secure_url,
        public_id: uploadedInvoice.public_id,
      },
    });

    let emailSentMessage = 'There was an issue sending the Invoice email';
    try {
      await this.mailService.sendInvoiceEmail(user.email, uploadedInvoice.secure_url);
      emailSentMessage = 'Invoice email sent successfully';
    } catch (error) {
      console.error('Error sending Invoice email:', error);
    }

    console.log(emailSentMessage);

    await this.cartItemService.clearCart({
      _id: userId,
      email: user.email,
      role: user.role,
    });

    return order;
  }

  public async cancelOrder(orderId: string) {
    const order = await this.orderModel.findById(orderId);

    if (!order) {
      throw new BadRequestException("Order not found, please check again.");
    }

    if (
      order.status === StatusType2.SHIPPED ||
      order.status === StatusType2.DELIVERED ||
      order.status === StatusType2.CANCELED
    ) {
      throw new BadRequestException("Order is already shipped, delivered, or canceled.");
    }

    // 1. Restore product quantities
    for (const item of order.items) {
      const product = await this.productService.findById(item.product.toString());

      product.quantity += item.quantity;
      product.sold = Math.max(0, product.sold - item.quantity);

      await product.save();
    }

    // 2. Reverse loyalty points and totalSpent
    const customer = await this.customerService.findById(order.customer.toString());

    if (customer) {
      const earnedPoints = Math.floor(order.total * 0.01);

      customer.loyaltyPoints = Math.max(0, customer.loyaltyPoints - earnedPoints);
      customer.totalSpent = Math.max(0, customer.totalSpent - order.total);
      await customer.save();
    }

    // 3. Cancel order
    order.status = StatusType2.CANCELED;
    await order.save();

    return {
      message: "Order has been canceled, product quantities restored, and customer stats updated.",
      orderId: order._id,
      status: order.status,
    };
  }



  public async findOrderById(orderId: string) {
    const order = await this.orderModel.findById(orderId).lean();

    if (!order) {
      throw new BadRequestException("Order not found, please check again.");
    }

    return order;
  }
}