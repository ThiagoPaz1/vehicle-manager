import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Logger } from 'nestjs-pino';
import {
  VehicleAudit,
  VehicleAuditDocument,
  VehicleEventType,
} from './schemas/vehicle-audit.schema';

export interface CreateAuditDto {
  vehicleId: string;
  event: VehicleEventType;
  data: Record<string, unknown>;
  timestamp: string;
}

@Injectable()
export class AuditsRepository {
  constructor(
    @InjectModel(VehicleAudit.name)
    private readonly auditModel: Model<VehicleAuditDocument>,
    private readonly logger: Logger,
  ) {}

  async create(dto: CreateAuditDto): Promise<VehicleAudit> {
    this.logger.debug(
      { vehicleId: dto.vehicleId, event: dto.event },
      'DB: inserting audit event',
    );
    const created = new this.auditModel(dto);
    const saved = await created.save();
    this.logger.debug({ vehicleId: dto.vehicleId }, 'DB: audit event inserted');
    return saved;
  }

  async findByVehicleId(vehicleId: string): Promise<VehicleAudit[]> {
    this.logger.debug({ vehicleId }, 'DB: querying audit events by vehicleId');
    const docs = await this.auditModel
      .find({ vehicleId })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    this.logger.debug(
      { vehicleId, count: docs.length },
      'DB: query returned audit events',
    );
    return docs;
  }
}
