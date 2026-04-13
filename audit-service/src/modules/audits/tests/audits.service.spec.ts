import { Test, TestingModule } from '@nestjs/testing';
import { Logger } from 'nestjs-pino';
import { AuditsRepository, CreateAuditDto } from '../audits.repository';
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

const mockRepository = {
  create: jest.fn(),
  findByVehicleId: jest.fn(),
};

const mockLogger = {
  log: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
};

describe('AuditsService', () => {
  let service: AuditsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditsService,
        { provide: AuditsRepository, useValue: mockRepository },
        { provide: Logger, useValue: mockLogger },
      ],
    }).compile();

    service = module.get<AuditsService>(AuditsService);
    jest.clearAllMocks();
  });

  describe('record', () => {
    it('should call repository.create with the given dto', async () => {
      const dto: CreateAuditDto = {
        vehicleId: 'uuid-123',
        event: VehicleEventType.CREATED,
        data: { placa: 'ABC-1234', modelo: 'Civic' },
        timestamp: '2024-01-01T00:00:00.000Z',
      };

      mockRepository.create.mockResolvedValue(mockAuditDoc);

      await service.record(dto);

      expect(mockRepository.create).toHaveBeenCalledWith(dto);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('findByVehicleId', () => {
    it('should return audit documents for a vehicleId', async () => {
      mockRepository.findByVehicleId.mockResolvedValue([mockAuditDoc]);

      const result = await service.findByVehicleId('uuid-123');

      expect(result).toEqual([mockAuditDoc]);
      expect(mockRepository.findByVehicleId).toHaveBeenCalledWith('uuid-123');
    });

    it('should return empty array when no audits exist', async () => {
      mockRepository.findByVehicleId.mockResolvedValue([]);

      const result = await service.findByVehicleId('uuid-999');

      expect(result).toEqual([]);
    });
  });
});
