import { Test, TestingModule } from '@nestjs/testing';
import { Logger } from 'nestjs-pino';
import { AuditsController } from '../audits.controller';
import { AuditsService } from '../audits.service';
import {
  VehicleAudit,
  VehicleEventType,
} from '../schemas/vehicle-audit.schema';

const mockAuditDoc: VehicleAudit = {
  vehicleId: 'uuid-123',
  event: VehicleEventType.CREATED,
  data: { placa: 'ABC-1234', modelo: 'Civic' },
  timestamp: '2024-01-01T00:00:00.000Z',
};

const mockService = {
  findByVehicleId: jest.fn(),
};

const mockLogger = {
  log: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
};

describe('AuditsController', () => {
  let controller: AuditsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuditsController],
      providers: [
        { provide: AuditsService, useValue: mockService },
        { provide: Logger, useValue: mockLogger },
      ],
    }).compile();

    controller = module.get<AuditsController>(AuditsController);
    jest.clearAllMocks();
  });

  describe('findByVehicleId', () => {
    it('should return audit history for a vehicleId', async () => {
      mockService.findByVehicleId.mockResolvedValue([mockAuditDoc]);

      const result = await controller.findByVehicleId('uuid-123');

      expect(result).toEqual([mockAuditDoc]);
      expect(mockService.findByVehicleId).toHaveBeenCalledWith('uuid-123');
    });

    it('should return empty array when no history exists', async () => {
      mockService.findByVehicleId.mockResolvedValue([]);

      const result = await controller.findByVehicleId('uuid-999');

      expect(result).toEqual([]);
      expect(mockService.findByVehicleId).toHaveBeenCalledWith('uuid-999');
    });
  });
});
