import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LoggerModule } from 'nestjs-pino';
import { AuditsModule } from './modules/audits/audits.module';

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        transport: { target: 'pino-pretty', options: { singleLine: true } },
        level: 'info',
        redact: ['req.headers.authorization'],
      },
    }),
    MongooseModule.forRoot(
      process.env.MONGODB_URI ??
        'mongodb://mongo:mongo@localhost:27017/audit_vehicle_db?authSource=admin',
    ),
    AuditsModule,
  ],
})
export class AppModule {}
