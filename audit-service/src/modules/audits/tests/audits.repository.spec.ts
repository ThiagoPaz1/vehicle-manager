import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Logger } from 'nestjs-pino';
import { AuditsRepository, CreateAuditDto } from '../audits.repository';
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

const mockSave = jest.fn();
const mockExec = jest.fn();

const mockAuditModel = jest.fn().mockImplementation(() => ({
  save: mockSave,
})) as jest.Mock & {
  find: jest.Mock;
};

mockAuditModel.find = jest.fn().mockReturnValue({
  sort: jest.fn().mockReturnThis(),
  lean: jest.fn().mockReturnThis(),
  exec: mockExec,
});

const mockLogger = {
  log: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
};

describe('AuditsRepository', () => {
  let repository: AuditsRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditsRepository,
        { provide: getModelToken(VehicleAudit.name), useValue: mockAuditModel },
        { provide: Logger, useValue: mockLogger },
      ],
    }).compile();

    repository = module.get<AuditsRepository>(AuditsRepository);
    jest.clearAllMocks();

    mockAuditModel.find = jest.fn().mockReturnValue({
      sort: jest.fn().mockReturnThis(),
      lean: jest.fn().mockReturnThis(),
      exec: mockExec,
    });
  });

  describe('create', () => {
    const dto: CreateAuditDto = {
      vehicleId: 'uuid-123',
      event: VehicleEventType.CREATED,
      data: { placa: 'ABC-1234', modelo: 'Civic' },
      timestamp: '2024-01-01T00:00:00.000Z',
    };

    it('should create and save an audit document', async () => {
      mockSave.mockResolvedValue(mockAuditDoc);

      const result = await repository.create(dto);

      expect(result).toEqual(mockAuditDoc);
      expect(mockAuditModel).toHaveBeenCalledWith(dto);
      expect(mockSave).toHaveBeenCalledTimes(1);
    });
  });

  describe('findByVehicleId', () => {
    it('should return audit documents for a vehicleId', async () => {
      mockExec.mockResolvedValue([mockAuditDoc]);

      const result = await repository.findByVehicleId('uuid-123');

      expect(result).toEqual([mockAuditDoc]);
      expect(mockAuditModel.find).toHaveBeenCalledWith({
        vehicleId: 'uuid-123',
      });
    });

    it('should return empty array when no audits exist', async () => {
      mockExec.mockResolvedValue([]);

      const result = await repository.findByVehicleId('uuid-999');

      expect(result).toEqual([]);
    });
  });
});
