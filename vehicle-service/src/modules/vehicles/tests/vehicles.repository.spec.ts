import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Logger } from 'nestjs-pino';
import { Prisma, Vehicle } from '../../../../generated/prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateVehicleDto } from '../dto/create-vehicle.dto';
import { UpdateVehicleDto } from '../dto/update-vehicle.dto';
import { VehiclesRepository } from '../vehicles.repository';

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

const mockPrisma = {
  vehicle: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
};

const mockLogger = {
  log: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
};

describe('VehiclesRepository', () => {
  let repository: VehiclesRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VehiclesRepository,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: Logger, useValue: mockLogger },
      ],
    }).compile();

    repository = module.get<VehiclesRepository>(VehiclesRepository);
    jest.clearAllMocks();
  });

  describe('create', () => {
    const dto: CreateVehicleDto = {
      placa: 'ABC-1234',
      chassi: '9BWZZZ377VT004251',
      renavam: '12345678901',
      modelo: 'Civic',
      marca: 'Honda',
      ano: 2024,
    };

    it('should create and return a vehicle', async () => {
      mockPrisma.vehicle.create.mockResolvedValue(mockVehicle);

      const result = await repository.create(dto);

      expect(result).toEqual(mockVehicle);
      expect(mockPrisma.vehicle.create).toHaveBeenCalledWith({ data: dto });
    });

    it('should throw ConflictException on unique constraint violation (P2002)', async () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError(
        'Unique constraint failed',
        { code: 'P2002', clientVersion: '5.0.0' },
      );
      mockPrisma.vehicle.create.mockRejectedValue(prismaError);

      await expect(repository.create(dto)).rejects.toThrow(ConflictException);
    });

    it('should rethrow unexpected errors', async () => {
      const unexpectedError = new Error('DB connection failed');
      mockPrisma.vehicle.create.mockRejectedValue(unexpectedError);

      await expect(repository.create(dto)).rejects.toThrow(
        'DB connection failed',
      );
    });
  });

  describe('findAll', () => {
    it('should return all vehicles ordered by createdAt desc', async () => {
      mockPrisma.vehicle.findMany.mockResolvedValue([mockVehicle]);

      const result = await repository.findAll();

      expect(result).toEqual([mockVehicle]);
      expect(mockPrisma.vehicle.findMany).toHaveBeenCalledWith({
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should return empty array when no vehicles exist', async () => {
      mockPrisma.vehicle.findMany.mockResolvedValue([]);

      const result = await repository.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findById', () => {
    it('should return a vehicle when found', async () => {
      mockPrisma.vehicle.findUnique.mockResolvedValue(mockVehicle);

      const result = await repository.findById('uuid-123');

      expect(result).toEqual(mockVehicle);
      expect(mockPrisma.vehicle.findUnique).toHaveBeenCalledWith({
        where: { id: 'uuid-123' },
      });
    });

    it('should return null when vehicle does not exist', async () => {
      mockPrisma.vehicle.findUnique.mockResolvedValue(null);

      const result = await repository.findById('uuid-999');

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    const dto: UpdateVehicleDto = { modelo: 'Corolla', marca: 'Toyota' };

    it('should update and return the vehicle', async () => {
      const updatedVehicle = { ...mockVehicle, ...dto };
      mockPrisma.vehicle.update.mockResolvedValue(updatedVehicle);

      const result = await repository.update('uuid-123', dto);

      expect(result).toEqual(updatedVehicle);
      expect(mockPrisma.vehicle.update).toHaveBeenCalledWith({
        where: { id: 'uuid-123' },
        data: dto,
      });
    });

    it('should throw NotFoundException when vehicle does not exist (P2025)', async () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError(
        'Record not found',
        { code: 'P2025', clientVersion: '5.0.0' },
      );
      mockPrisma.vehicle.update.mockRejectedValue(prismaError);

      await expect(repository.update('uuid-999', dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ConflictException on unique constraint violation (P2002)', async () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError(
        'Unique constraint failed',
        { code: 'P2002', clientVersion: '5.0.0' },
      );
      mockPrisma.vehicle.update.mockRejectedValue(prismaError);

      await expect(repository.update('uuid-123', dto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should rethrow unexpected errors', async () => {
      const unexpectedError = new Error('DB connection failed');
      mockPrisma.vehicle.update.mockRejectedValue(unexpectedError);

      await expect(repository.update('uuid-123', dto)).rejects.toThrow(
        'DB connection failed',
      );
    });
  });

  describe('delete', () => {
    it('should delete and return the vehicle', async () => {
      mockPrisma.vehicle.delete.mockResolvedValue(mockVehicle);

      const result = await repository.delete('uuid-123');

      expect(result).toEqual(mockVehicle);
      expect(mockPrisma.vehicle.delete).toHaveBeenCalledWith({
        where: { id: 'uuid-123' },
      });
    });

    it('should throw NotFoundException when vehicle does not exist (P2025)', async () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError(
        'Record not found',
        { code: 'P2025', clientVersion: '5.0.0' },
      );
      mockPrisma.vehicle.delete.mockRejectedValue(prismaError);

      await expect(repository.delete('uuid-999')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should rethrow unexpected errors', async () => {
      const unexpectedError = new Error('DB connection failed');
      mockPrisma.vehicle.delete.mockRejectedValue(unexpectedError);

      await expect(repository.delete('uuid-123')).rejects.toThrow(
        'DB connection failed',
      );
    });
  });
});
