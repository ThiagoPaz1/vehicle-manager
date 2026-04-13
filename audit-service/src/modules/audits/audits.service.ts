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
      'Recording vehicle event',
    );
    await this.auditsRepository.create(dto);
    this.logger.log(
      { vehicleId: dto.vehicleId, event: dto.event },
      'Vehicle event recorded successfully',
    );
  }

  async findByVehicleId(vehicleId: string): Promise<VehicleAudit[]> {
    this.logger.log({ vehicleId }, 'Fetching audit history by vehicleId');
    const docs = await this.auditsRepository.findByVehicleId(vehicleId);
    this.logger.log(
      { vehicleId, total: docs.length },
      'Audit history fetched successfully',
    );
    return docs;
  }
}
