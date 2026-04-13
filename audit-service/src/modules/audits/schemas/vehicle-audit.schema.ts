import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type VehicleAuditDocument = HydratedDocument<VehicleAudit>;

export enum VehicleEventType {
  CREATED = 'vehicle.created',
  UPDATED = 'vehicle.updated',
  VIEWED = 'vehicle.viewed',
  DELETED = 'vehicle.deleted',
}

@Schema({
  collection: 'vehicle_audits',
  timestamps: { createdAt: true, updatedAt: false },
})
export class VehicleAudit {
  @Prop({ required: true, index: true })
  vehicleId!: string;

  @Prop({ required: true, enum: VehicleEventType })
  event!: VehicleEventType;

  @Prop({ type: Object, required: true })
  data!: Record<string, unknown>;

  @Prop({ required: true })
  timestamp!: string;
}

export const VehicleAuditSchema = SchemaFactory.createForClass(VehicleAudit);
