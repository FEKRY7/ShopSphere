import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy } from 'passport-google-oauth20';
import { User, UserDocument } from './user.schema';
import { ValidateUserDto } from './dtos/validate.user.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthProvider } from './auth.provider';
import { JWTPayloadType } from 'src/untils/types';
import { Token, TokenDocument } from '../Token/token.schema';
import { StatusType } from '../untils/enums';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy) {
    constructor(
        @InjectModel(User.name) private userModel: Model<UserDocument>,
        @InjectModel(Token.name) private tokenModel: Model<TokenDocument>,
        private readonly authProvider: AuthProvider,
    ) {
        super({
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: process.env.CALLBACK_URL,
            scope: ['profile', 'email'],
        });
    }

    public async validate(accessToken: string, refreshToken: string, profile: Profile): Promise<any> {
        const email = profile.emails?.[0]?.value;
        const name = profile.displayName;
        const avatar = profile.photos?.[0]?.value;

        if (!email) {
            throw new Error('Email is required from OAuth profile');
        }

        const { user, token } = await this.validateUser({ email, name, avatar });
        console.log('Authenticated user:', user);
        console.log('Generated token:', token);
        return { user, token };
    }


    public async validateUser(validateUserDto: ValidateUserDto): Promise<{ user: User; token: string }> {
        const { email, name, avatar } = validateUserDto;

        let user = await this.userModel.findOne({ email });
 
        console.log('User not found. Creating...');
        const newUser = new this.userModel({
            email,
            name,
            confirmEmail: true,
            status: StatusType.ONLINE,
            avatar,
        });

        user = await newUser.save();

        const payload: JWTPayloadType = {
            _id: user._id.toString(),
            role: user.role,
            email: user.email,
        };
        const token = await this.authProvider.generateJWT(payload);
        // Store token in DB
        await this.tokenModel.create({ token, user: user._id });

        return { user, token };
    }


}