import { Injectable } from '@nestjs/common';
import { Logger } from 'nestjs-pino';
import { AuditsRepository, CreateAuditDto } from './audits.repository';
import { VehicleAudit } from './schemas/vehicle-audit.schema';

@Injectable()
export class AuditsService {
  constructor(
    private readonly auditsRepository: AuditsRepository,
    private readonly logger: Logger,
  ) {}

  async record(dto: CreateAuditDto): Promise<void> {
    this.logger.log(
      { vehicleId: dto.vehicleId, event: dto.event },
      'AuditsService.record — persisting event',
    );
    await this.auditsRepository.create(dto);
  }

  async findByVehicleId(vehicleId: string): Promise<VehicleAudit[]> {
    this.logger.log({ vehicleId }, 'AuditsService.findByVehicleId');
    return this.auditsRepository.findByVehicleId(vehicleId);
  }
}
