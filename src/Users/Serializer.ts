import { PassportSerializer } from '@nestjs/passport';
import { User } from './user.schema';
import { UsersService } from './users.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class SessionSerializer extends PassportSerializer {
  constructor(
    private readonly usersService: UsersService
  ) {
    super();
  }

  serializeUser(user: User, done: Function) {
    console.log('Serializer User');
    done(null, user);
  }

  async deserializeUser(payload: any, done: Function) {
    const user = await this.usersService.getCurrentUser(payload._id);
    return user ? done(null, user) : done(null, null);
  }
}