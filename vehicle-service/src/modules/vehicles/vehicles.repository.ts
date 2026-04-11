import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Logger } from 'nestjs-pino';
import { Prisma, Vehicle } from '../../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';

@Injectable()
export class VehiclesRepository {
  constructor(
    private readonly logger: Logger,
    private readonly prisma: PrismaService,
  ) {}

  async create(data: CreateVehicleDto): Promise<Vehicle> {
    this.logger.debug({ placa: data.placa }, 'DB: inserting vehicle');

    try {
      const vehicle = await this.prisma.vehicle.create({ data });
      this.logger.debug({ vehicleId: vehicle.id }, 'DB: vehicle inserted');
      return vehicle;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Já existe um veículo com o(s) campo(s) duplicado(s)',
        );
      }
      throw error;
    }
  }

  async findAll(): Promise<Vehicle[]> {
    this.logger.debug('DB: querying all vehicles');

    const vehicles = await this.prisma.vehicle.findMany({
      orderBy: { createdAt: 'desc' },
    });

    this.logger.debug(
      { count: vehicles.length },
      'DB: query returned vehicles',
    );

    return vehicles;
  }

  async findById(id: string): Promise<Vehicle | null> {
    this.logger.debug({ vehicleId: id }, 'DB: querying vehicle by id');

    const vehicle = await this.prisma.vehicle.findUnique({ where: { id } });

    this.logger.debug({ vehicleId: id, found: !!vehicle }, 'DB: query result');

    return vehicle;
  }

  async update(id: string, data: UpdateVehicleDto): Promise<Vehicle> {
    this.logger.debug({ vehicleId: id }, 'DB: updating vehicle');

    try {
      const vehicle = await this.prisma.vehicle.update({ where: { id }, data });
      this.logger.debug({ vehicleId: id }, 'DB: vehicle updated');
      return vehicle;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException(`Veículo com id ${id} não encontrado`);
        }
        if (error.code === 'P2002') {
          throw new ConflictException(
            'Já existe um veículo com o(s) campo(s) duplicado(s)',
          );
        }
      }
      throw error;
    }
  }

  async delete(id: string): Promise<Vehicle> {
    this.logger.debug({ vehicleId: id }, 'DB: deleting vehicle');

    try {
      const vehicle = await this.prisma.vehicle.delete({ where: { id } });
      this.logger.debug({ vehicleId: id }, 'DB: vehicle deleted');
      return vehicle;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Veículo com id ${id} não encontrado`);
      }
      throw error;
    }
  }
}
