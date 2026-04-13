import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { Logger } from 'nestjs-pino';
import { AuditsService } from './audits.service';
import { VehicleEventType } from './schemas/vehicle-audit.schema';

interface VehicleEventPayload {
  event: VehicleEventType;
  vehicleId: string;
  data: Record<string, unknown>;
  timestamp: string;
}

@Controller()
export class AuditsConsumer {
  constructor(
    private readonly auditsService: AuditsService,
    private readonly logger: Logger,
  ) {}

  @EventPattern('vehicle.created')
  async handleCreated(@Payload() payload: VehicleEventPayload): Promise<void> {
    this.logger.log(
      { vehicleId: payload.vehicleId },
      'Received vehicle.created',
    );
    await this.auditsService.record(payload);
  }

  @EventPattern('vehicle.updated')
  async handleUpdated(@Payload() payload: VehicleEventPayload): Promise<void> {
    this.logger.log(
      { vehicleId: payload.vehicleId },
      'Received vehicle.updated',
    );
    await this.auditsService.record(payload);
  }

  @EventPattern('vehicle.viewed')
  async handleViewed(@Payload() payload: VehicleEventPayload): Promise<void> {
    this.logger.log(
      { vehicleId: payload.vehicleId },
      'Received vehicle.viewed',
    );
    await this.auditsService.record(payload);
  }

  @EventPattern('vehicle.deleted')
  async handleDeleted(@Payload() payload: VehicleEventPayload): Promise<void> {
    this.logger.log(
      { vehicleId: payload.vehicleId },
      'Received vehicle.deleted',
    );
    await this.auditsService.record(payload);
  }
}
