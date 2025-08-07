// import { Injectable } from '@nestjs/common';
// import Stripe from 'stripe';
// import { ConfigService } from '@nestjs/config';

// @Injectable()
// export class StripeService {
//   private stripe: Stripe;

//   constructor(private readonly configService: ConfigService) {
//     this.stripe = new Stripe(this.configService.get('STRIPE_SECRET_KEY'));
//   }

//   async createPaymentIntent(amount: number, currency: string) {
//     return this.stripe.paymentIntents.create({
//       amount,
//       currency,
//     });
//   }

// }


import Stripe from 'stripe';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class StripeService {
    private stripe: Stripe;

    constructor(private readonly configService: ConfigService) {
        this.stripe = new Stripe(this.configService.get<string>('STRIPE_SECRET_KEY'));
    }

// stripe.service.ts
async createCheckoutSession(amount: number, metadata: any) {
  const session = await this.stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'payment',
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'Your Order',
          },
          unit_amount: amount, // in cents
        },
        quantity: 1,
      },
    ],
    metadata, // هنا نمرر البيانات
    success_url: `http://localhost:3000/api/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `http://localhost:3000/checkout/cancel`,
  });

  return session.url;
}



  public async retrieveSessionDetails(sessionId: string) {
  const session = await this.stripe.checkout.sessions.retrieve(sessionId);
  return {
    id: session.id,
    customerEmail: session.customer_details?.email || 'N/A',
    metadata: session.metadata,
  };
}



}
