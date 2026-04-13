import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuditsConsumer } from './audits.consumer';
import { AuditsRepository } from './audits.repository';
import { AuditsService } from './audits.service';
import {
  VehicleAudit,
  VehicleAuditSchema,
} from './schemas/vehicle-audit.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: VehicleAudit.name, schema: VehicleAuditSchema },
    ]),
  ],
  controllers: [AuditsConsumer],
  providers: [AuditsService, AuditsRepository],
  exports: [AuditsService],
})
export class AuditsModule {}
