import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Logger } from 'nestjs-pino';
import { Vehicle } from '../../../../generated/prisma/client';

export enum VehicleEvent {
  CREATED = 'vehicle.created',
  UPDATED = 'vehicle.updated',
  VIEWED = 'vehicle.viewed',
  DELETED = 'vehicle.deleted',
}

@Injectable()
export class VehicleMessagingService {
  constructor(
    @Inject('VEHICLE_MESSAGING') private readonly client: ClientProxy,
    private readonly logger: Logger,
  ) {}

  publish(event: VehicleEvent, vehicle: Vehicle): void {
    const payload = {
      event,
      vehicleId: vehicle.id,
      data: vehicle,
      timestamp: new Date().toISOString(),
    };

    this.client.emit(event, payload);

    this.logger.log(
      { event, vehicleId: vehicle.id },
      'Vehicle event published',
    );
  }
}
