import { Injectable } from '@nestjs/common';

@Injectable()
export class ShippingService {
  printShipmentNotice(items: ShippableItem[]): void {
    if (items.length === 0) return;

    let totalWeight = 0;

    console.log('\n** Shipment notice **');
    items.forEach((item) => {
      const itemTotalWeight = item.quantity * item.weight;
      totalWeight += itemTotalWeight;
      const itemWeightInKg = itemTotalWeight / 1000;
      console.log(`${item.quantity}x ${item.name}  ${itemWeightInKg.toFixed(1)}kg`);
    });

    const totalWeightInKg = totalWeight / 1000;
    console.log(`Total weight: ${totalWeightInKg.toFixed(1)}kg\n`);
  }
}
