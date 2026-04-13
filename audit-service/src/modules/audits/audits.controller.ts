import { Controller, Get, Param } from '@nestjs/common';
import { Logger } from 'nestjs-pino';
import { AuditsService } from './audits.service';
import { VehicleAudit } from './schemas/vehicle-audit.schema';

@Controller('audits')
export class AuditsController {
  constructor(
    private readonly auditsService: AuditsService,
    private readonly logger: Logger,
  ) {}

  @Get(':vehicleId')
  async findByVehicleId(
    @Param('vehicleId') vehicleId: string,
  ): Promise<VehicleAudit[]> {
    this.logger.log({ vehicleId }, 'GET /audits/:vehicleId');
    return this.auditsService.findByVehicleId(vehicleId);
  }
}
