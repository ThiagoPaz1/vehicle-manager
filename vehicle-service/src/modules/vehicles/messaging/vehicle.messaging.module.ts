import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { VehicleMessagingService } from './vehicle.messaging.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'VEHICLE_MESSAGING',
        transport: Transport.RMQ,
        options: {
          urls: [
            process.env.RABBITMQ_URL ?? 'amqp://rabbit:rabbit@localhost:5672',
          ],
          queue: 'vehicle_events',
          queueOptions: {
            durable: true,
          },
        },
      },
    ]),
  ],
  providers: [VehicleMessagingService],
  exports: [VehicleMessagingService],
})
export class VehicleMessagingModule {}
