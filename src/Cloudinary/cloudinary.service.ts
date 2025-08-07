import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import {
  v2 as cloudinary,
  UploadApiResponse,
} from 'cloudinary';
import { JWTPayloadType } from 'src/untils/types';
import { Readable } from 'stream';
import { createCanvas } from 'canvas';

@Injectable()
export class CloudinaryService {
  constructor() {
    cloudinary.config({
      cloud_name: process.env.COLUD_NAME, // Corrected the typo from COLUD_NAME
      api_key: process.env.API_KEY,
      api_secret: process.env.API_SECRET,
    });
  }



  async uploadOrderReceiptImageToCloudinary(
    orderId: string,
    customerEmail: string,
    details: {
      customerName: string;
      address: string;
      subtotal: number;
      shippingFee: number;
      total: number;
      discount?: number; // 👈 Added
      shippingItems: { name: string; quantity: number; weight: number }[];
      orderDate?: Date;
    },
  ): Promise<UploadApiResponse> {
    const {
      customerName,
      address,
      subtotal,
      shippingFee,
      total,
      discount = 0, // 👈 Default to 0 if not provided
      shippingItems,
      orderDate = new Date(),
    } = details;

    const formattedDate = orderDate.toLocaleDateString('en-GB'); // e.g., 11/07/2025

    const width = 600;
    const height = 600;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#000000';
    ctx.font = '20px Arial';

    const lines: string[] = [
      '🧾 Receipt',
      `Date: ${formattedDate}`,
      `Customer Email: ${customerEmail}`,
      `Order ID: ${orderId}`,
      `Customer: ${customerName}`,
      `Your Address: ${address}`,
      `Subtotal: ${subtotal} USD`,
    ];

    if (discount > 0) {
      lines.push(`Discount: -${discount} USD`);
    }

    lines.push(
      `Shipping Fee: ${shippingFee} USD`,
      `Total Paid: ${total} USD`,
      '---------------------------',
      '📦 Shipment Notice',
    );

    let totalWeight = 0;
    for (const item of shippingItems) {
      totalWeight += item.weight;

      const weightDisplay =
        item.weight < 1000
          ? `${item.weight}g`
          : `${(item.weight / 1000).toFixed(2)}kg`;

      lines.push(`${item.quantity}x ${item.name}  ${weightDisplay}`);
    }

    const totalWeightDisplay =
      totalWeight < 1000
        ? `${totalWeight}g`
        : `${(totalWeight / 1000).toFixed(2)}kg`;

    lines.push(`Total weight: ${totalWeightDisplay}`);
    lines.push('---------------------------');
    lines.push('Thank you for your order!');

    let y = 40;
    for (const line of lines) {
      ctx.fillText(line, 40, y);
      y += 35;
    }

    const buffer = canvas.toBuffer('image/png');

    return new Promise((resolve, reject) => {
      const upload = cloudinary.uploader.upload_stream(
        {
          folder: `order-invoice/${customerEmail}`,
          resource_type: 'image',
          public_id: `receipt-${orderId}`,
          overwrite: true,
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result as UploadApiResponse);
        },
      );

      Readable.from(buffer).pipe(upload);
    });
  }

  public async destroyImage(publicId: string): Promise<{ result: string }> {
    if (!publicId) {
      throw new BadRequestException('Public ID is required to delete an image');
    }

    return new Promise((resolve, reject) => {
      cloudinary.uploader.destroy(publicId, (error, result) => {
        if (error) {
          return reject(new Error('Image deletion failed: ' + error.message));
        }
        resolve(result);
      });
    });
  }

  public async uploadBrandImage(
    payload: JWTPayloadType,
    file: Express.Multer.File,
  ): Promise<UploadApiResponse> {
    if (!file || !file.buffer) {
      throw new BadRequestException('Invalid file or file buffer is missing');
    }

    return new Promise((resolve, reject) => {
      const upload = cloudinary.uploader.upload_stream(
        {
          folder: `Project-Fawry/${payload._id}/brandImage`,
          resource_type: 'image',
        },
        (error, result) => {
          if (error) {
            return reject(new Error('Image upload failed: ' + error.message));
          }
          console.log('Cloudinary Upload Result:', result);
          resolve(result);
        },
      );

      Readable.from(file.buffer).pipe(upload);
    });
  }

  public async uploadProductImageUrl(
    payload: JWTPayloadType,
    file: Express.Multer.File,
  ): Promise<UploadApiResponse> {
    if (!file || !file.buffer) {
      throw new BadRequestException('Invalid file or file buffer is missing');
    }

    return new Promise((resolve, reject) => {
      const upload = cloudinary.uploader.upload_stream(
        {
          folder: `Project-Fawry/${payload._id}/ProductImage`,
          resource_type: 'image',
        },
        (error, result) => {
          if (error) {
            return reject(new Error('Image upload failed: ' + error.message));
          }
          console.log('Cloudinary Upload Result:', result);
          resolve(result);
        },
      );

      Readable.from(file.buffer).pipe(upload);
    });
  }

  public async uploadMultipleGalleryImages(
    payload: JWTPayloadType,
    files: Express.Multer.File[],
  ): Promise<{ secure_url: string; public_id: string }[]> {
    if (!files || !files.length) {
      throw new BadRequestException('No files provided');
    }

    const uploads = files.map(
      (file) =>
        new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
          const upload = cloudinary.uploader.upload_stream(
            {
              folder: `Project-Fawry/${payload._id}/ProductGallery`,
              resource_type: 'image',
            },
            (error, result) => {
              if (error) return reject(error);
              resolve({
                secure_url: result.secure_url,
                public_id: result.public_id,
              });
            },
          );
          Readable.from(file.buffer).pipe(upload);
        }),
    );

    return await Promise.all(uploads);
  }

  public async uploadCategoryImage(
    payload: JWTPayloadType,
    file: Express.Multer.File,
  ): Promise<UploadApiResponse> {
    if (!file?.buffer) {
      throw new BadRequestException('Invalid or missing image file.');
    }

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `Project-Fawry/${payload._id}/CategoryImage`,
          resource_type: 'image',
        },
        (error, result) => {
          if (error) {
            console.error('❌ Cloudinary Upload Error:', error);
            return reject(new Error('Image upload failed: ' + error.message));
          }
          resolve(result as UploadApiResponse);
        },
      );

      Readable.from(file.buffer).pipe(uploadStream);
    });
  }

  public async uploadSubCategoryImage(
    payload: JWTPayloadType,
    file: Express.Multer.File,
  ): Promise<UploadApiResponse> {
    if (!file?.buffer) {
      throw new BadRequestException('Invalid or missing image file.');
    }

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `Project-Fawry/${payload._id}/SubCategoryImage`,
          resource_type: 'image',
        },
        (error, result) => {
          if (error) {
            console.error('❌ Cloudinary Upload Error:', error);
            return reject(new Error('Image upload failed: ' + error.message));
          }
          resolve(result as UploadApiResponse);
        },
      );

      Readable.from(file.buffer).pipe(uploadStream);
    });
  }
}
