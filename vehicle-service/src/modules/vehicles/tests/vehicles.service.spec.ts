import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Logger } from 'nestjs-pino';
import { Vehicle } from '../../../../generated/prisma/client';
import { CreateVehicleDto } from '../dto/create-vehicle.dto';
import { UpdateVehicleDto } from '../dto/update-vehicle.dto';
import {
  VehicleEvent,
  VehicleMessagingService,
} from '../messaging/vehicle.messaging.service';
import { VehiclesRepository } from '../vehicles.repository';
import { VehiclesService } from '../vehicles.service';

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

const mockRepository = {
  create: jest.fn(),
  findAll: jest.fn(),
  findById: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

const mockMessagingService = {
  publish: jest.fn(),
};

const mockLogger = {
  log: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
};

describe('VehiclesService', () => {
  let service: VehiclesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VehiclesService,
        { provide: VehiclesRepository, useValue: mockRepository },
        { provide: VehicleMessagingService, useValue: mockMessagingService },
        { provide: Logger, useValue: mockLogger },
      ],
    }).compile();

    service = module.get<VehiclesService>(VehiclesService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a vehicle and publish CREATED event', async () => {
      const dto: CreateVehicleDto = {
        placa: 'ABC-1234',
        chassi: '9BWZZZ377VT004251',
        renavam: '12345678901',
        modelo: 'Civic',
        marca: 'Honda',
        ano: 2024,
      };

      mockRepository.create.mockResolvedValue(mockVehicle);

      const result = await service.create(dto);

      expect(result).toEqual(mockVehicle);
      expect(mockRepository.create).toHaveBeenCalledWith(dto);
      expect(mockMessagingService.publish).toHaveBeenCalledWith(
        VehicleEvent.CREATED,
        mockVehicle,
      );
    });
  });

  describe('findAll', () => {
    it('should return all vehicles', async () => {
      mockRepository.findAll.mockResolvedValue([mockVehicle]);

      const result = await service.findAll();

      expect(result).toEqual([mockVehicle]);
      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return empty array when no vehicles exist', async () => {
      mockRepository.findAll.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a vehicle when found', async () => {
      mockRepository.findById.mockResolvedValue(mockVehicle);

      const result = await service.findOne('uuid-123');

      expect(result).toEqual(mockVehicle);
      expect(mockRepository.findById).toHaveBeenCalledWith('uuid-123');
      expect(mockMessagingService.publish).toHaveBeenCalledWith(
        VehicleEvent.VIEWED,
        mockVehicle,
      );
    });

    it('should throw NotFoundException when vehicle does not exist', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(service.findOne('uuid-999')).rejects.toThrow(
        NotFoundException,
      );
      expect(mockMessagingService.publish).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should update a vehicle and publish UPDATED event', async () => {
      const dto: UpdateVehicleDto = { modelo: 'Corolla', marca: 'Toyota' };
      const updatedVehicle = { ...mockVehicle, ...dto };

      mockRepository.update.mockResolvedValue(updatedVehicle);

      const result = await service.update('uuid-123', dto);

      expect(result).toEqual(updatedVehicle);
      expect(mockRepository.update).toHaveBeenCalledWith('uuid-123', dto);
      expect(mockMessagingService.publish).toHaveBeenCalledWith(
        VehicleEvent.UPDATED,
        updatedVehicle,
      );
    });
  });

  describe('delete', () => {
    it('should delete a vehicle and publish DELETED event', async () => {
      mockRepository.delete.mockResolvedValue(mockVehicle);

      const result = await service.delete('uuid-123');

      expect(result).toEqual(mockVehicle);
      expect(mockRepository.delete).toHaveBeenCalledWith('uuid-123');
      expect(mockMessagingService.publish).toHaveBeenCalledWith(
        VehicleEvent.DELETED,
        mockVehicle,
      );
    });
  });
});
