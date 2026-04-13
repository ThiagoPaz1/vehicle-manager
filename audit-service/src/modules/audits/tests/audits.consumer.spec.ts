import { Test, TestingModule } from '@nestjs/testing';
import { Logger } from 'nestjs-pino';
import { AuditsConsumer } from '../audits.consumer';
import { AuditsService } from '../audits.service';
import { VehicleEventType } from '../schemas/vehicle-audit.schema';

const mockPayload = {
  vehicleId: 'uuid-123',
  event: VehicleEventType.CREATED,
  data: { placa: 'ABC-1234', modelo: 'Civic' },
  timestamp: '2024-01-01T00:00:00.000Z',
};

const mockService = {
  record: jest.fn(),
};

const mockLogger = {
  log: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
};

describe('AuditsConsumer', () => {
  let consumer: AuditsConsumer;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuditsConsumer],
      providers: [
        { provide: AuditsService, useValue: mockService },
        { provide: Logger, useValue: mockLogger },
      ],
    }).compile();

    consumer = module.get<AuditsConsumer>(AuditsConsumer);
    jest.clearAllMocks();
  });

  it('should call service.record on vehicle.created', async () => {
    await consumer.handleCreated({
      ...mockPayload,
      event: VehicleEventType.CREATED,
    });

    expect(mockService.record).toHaveBeenCalledWith(
      expect.objectContaining({ event: VehicleEventType.CREATED }),
    );
  });

  it('should call service.record on vehicle.updated', async () => {
    await consumer.handleUpdated({
      ...mockPayload,
      event: VehicleEventType.UPDATED,
    });

    expect(mockService.record).toHaveBeenCalledWith(
      expect.objectContaining({ event: VehicleEventType.UPDATED }),
    );
  });

  it('should call service.record on vehicle.viewed', async () => {
    await consumer.handleViewed({
      ...mockPayload,
      event: VehicleEventType.VIEWED,
    });

    expect(mockService.record).toHaveBeenCalledWith(
      expect.objectContaining({ event: VehicleEventType.VIEWED }),
    );
  });

  it('should call service.record on vehicle.deleted', async () => {
    await consumer.handleDeleted({
      ...mockPayload,
      event: VehicleEventType.DELETED,
    });

    expect(mockService.record).toHaveBeenCalledWith(
      expect.objectContaining({ event: VehicleEventType.DELETED }),
    );
  });
});
