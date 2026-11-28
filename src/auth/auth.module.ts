import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { User, userSchmema } from '../users/schemas/user.schema.js';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { Authentication } from '../middleware/auth.middleware.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: User.name, schema: userSchmema }]),
  JwtModule.registerAsync({
    inject: [ConfigService],
    useFactory: (config: ConfigService) => ({
      secret: config.getOrThrow<string>('JWT_SECRET'),
      signOptions: { expiresIn: "1h" }
    }),
  }),
],
  controllers: [AuthController],
  providers: [AuthService,
    JwtService,
  ],
})
export class AuthModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
      consumer
        .apply(Authentication)
        .forRoutes({ path: "/auth/{*demo}" , method: RequestMethod.ALL })
  }
}
