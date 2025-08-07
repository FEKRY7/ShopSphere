import {
  Module,
} from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User, UserSchema } from './user.schema';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';
import { AuthProvider } from './auth.provider';
import { MailModule } from 'src/mail/mail.module';
import { OtpService } from './otpGenerator.provider';
import { MongooseModule } from '@nestjs/mongoose';
import { Token, TokenSchema } from 'src/Token/token.schema';
import { CloudinaryModule } from 'src/Cloudinary/cloudinary.module';
import { GoogleStrategy } from './googleOAuth.provider';
import { SessionSerializer } from './Serializer';


@Module({
  controllers: [UsersController],
  exports: [
    UsersService,
    AuthProvider
  ], // Export UsersService for use in other modules
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Token.name, schema: TokenSchema },
    ]),    
    JwtModule.registerAsync({ 
      imports: [ConfigModule],
      useFactory: () => ({
        global: true,
        secret: process.env.JWT_SECRET, // Ensure the JWT secret is set in .env
        signOptions: { expiresIn: process.env.JWT_EXPIRES_IN },
      }),
    }),
    MailModule,
    CloudinaryModule,
  ],
  providers: [
    UsersService,
    AuthProvider,
    OtpService,
    GoogleStrategy,
    SessionSerializer,
  ],
})
export class UsersModule {}
