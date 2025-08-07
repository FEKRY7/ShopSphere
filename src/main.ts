import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import * as session from 'express-session';
import * as passport from 'passport';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe(
  {
    whitelist:true, 
    forbidNonWhitelisted:true,
  }
  ));
  
    app.use(helmet());

  app.use(
    session({
      secret: process.env.KEY_SECRET,
      saveUninitialized: false,
      resave: false,
      cookie: {
        maxAge: 60000,  
      },
    }), 
  );

  app.use(passport.initialize());
  app.use(passport.session());

  await app.listen(process.env.PORT);
}
bootstrap();
 
// npm run start:dev  