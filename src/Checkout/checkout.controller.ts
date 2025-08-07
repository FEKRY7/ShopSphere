import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Query,
  Res,
  UseGuards,
  Patch,
} from '@nestjs/common';
import { Response } from 'express';
import { CheckoutService } from './checkout.service';
import { CheckoutDto } from './dtos/checkout.dto';
import { StripeService } from './stripe.service';
import { AuthGuard } from 'src/guards/auth.guard';
import { JWTPayloadType } from 'src/untils/types';
import { CurrentUser } from 'src/Users/decorators/current-user.decorator';

@Controller('/api/checkout')
export class CheckoutController {
  constructor(
    private readonly checkoutService: CheckoutService,
    private readonly stripeService: StripeService,
  ) { }

  @Post(':customerId')
  @UseGuards(AuthGuard)
  public async Checkout(
    @Param('customerId') customerId: string,
    @Body() checkoutDto: CheckoutDto,
    @CurrentUser() payload: JWTPayloadType,
  ) {
    return this.checkoutService.checkout(payload, customerId, checkoutDto);
  }

  @Get('success')
  public async paymentSuccess(
    @Query('session_id') sessionId: string,
    @Res() res: Response,
  ) {
    const order = await this.checkoutService.paymentSuccess(sessionId);

    return res.send(`
      <html>
        <head>
          <title>Payment Success</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            h1 { color: green; }
          </style>
        </head>
        <body>
          <h1>✅ Payment Successful!</h1>
          <p>Order ID: <strong>${order._id}</strong></p>
          <p>Transaction ID: <strong>${order.transactionId}</strong></p>
          <p>Total Paid: <strong>${order.total} USD</strong></p>
        </body>
      </html>
    `);
  }

  @Patch('cancel/:orderId')
  @UseGuards(AuthGuard)
  public async CancelOrder(
    @Param('orderId') orderId: string,
  ) {
    return this.checkoutService.cancelOrder(orderId);
  }
  
  @Get(':orderId')
  @UseGuards(AuthGuard)
  public async FindOrderById(
    @Param('orderId') orderId: string,
  ) {
    return this.checkoutService.findOrderById(orderId);
  }
}
