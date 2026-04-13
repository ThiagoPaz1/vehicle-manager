import { Test, TestingModule } from '@nestjs/testing';
import { Logger } from 'nestjs-pino';
import { Vehicle } from '../../../../../generated/prisma/client';
import {
  VehicleEvent,
  VehicleMessagingService,
} from '../../messaging/vehicle.messaging.service';

const mockVehicle: Vehicle = {
  id: 'uuid-123',
  placa: 'ABC-1234',
  chassi: '9BWZZZ377VT004251',
  renavam: '12345678901',
  modelo: 'Civic',
  marca: 'Honda',
  ano: 2024,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockClientProxy = {
  emit: jest.fn(),
};

const mockLogger = {
  log: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
};

describe('VehicleMessagingService', () => {
  let messagingService: VehicleMessagingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VehicleMessagingService,
        { provide: 'VEHICLE_MESSAGING', useValue: mockClientProxy },
        { provide: Logger, useValue: mockLogger },
      ],
    }).compile();

    messagingService = module.get<VehicleMessagingService>(
      VehicleMessagingService,
    );
    jest.clearAllMocks();
  });

  describe('publish', () => {
    it('should emit the event with the correct payload', () => {
      messagingService.publish(VehicleEvent.CREATED, mockVehicle);

      expect(mockClientProxy.emit).toHaveBeenCalledTimes(1);
      expect(mockClientProxy.emit).toHaveBeenCalledWith(
        VehicleEvent.CREATED,
        expect.objectContaining({
          event: VehicleEvent.CREATED,
          vehicleId: mockVehicle.id,
          data: mockVehicle,
          timestamp: expect.any(String) as string,
        }),
      );
    });

    it('should emit vehicle.created event', () => {
      messagingService.publish(VehicleEvent.CREATED, mockVehicle);

      expect(mockClientProxy.emit).toHaveBeenCalledWith(
        'vehicle.created',
        expect.any(Object) as object,
      );
    });

    it('should emit vehicle.updated event', () => {
      messagingService.publish(VehicleEvent.UPDATED, mockVehicle);

      expect(mockClientProxy.emit).toHaveBeenCalledWith(
        'vehicle.updated',
        expect.any(Object) as object,
      );
    });

    it('should emit vehicle.viewed event', () => {
      messagingService.publish(VehicleEvent.VIEWED, mockVehicle);

      expect(mockClientProxy.emit).toHaveBeenCalledWith(
        'vehicle.viewed',
        expect.any(Object) as object,
      );
    });

    it('should emit vehicle.deleted event', () => {
      messagingService.publish(VehicleEvent.DELETED, mockVehicle);

      expect(mockClientProxy.emit).toHaveBeenCalledWith(
        'vehicle.deleted',
        expect.any(Object) as object,
      );
    });
  });
});
