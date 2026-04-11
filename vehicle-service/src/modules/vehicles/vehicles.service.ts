import { Injectable, NotFoundException } from '@nestjs/common';
import { Logger } from 'nestjs-pino';
import { Vehicle } from '../../../generated/prisma/client';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { VehiclesRepository } from './vehicles.repository';

@Injectable()
export class VehiclesService {
  constructor(
    private readonly logger: Logger,
    private readonly vehiclesRepository: VehiclesRepository,
  ) {}

  async create(dto: CreateVehicleDto): Promise<Vehicle> {
    this.logger.log(
      {
        level: 'info',
        placa: dto?.placa,
        marca: dto?.marca,
        modelo: dto?.modelo,
      },
      'Creating vehicle',
    );

    const vehicle = await this.vehiclesRepository.create(dto);

    this.logger.log({ vehicleId: vehicle.id }, 'Vehicle created successfully');

    return vehicle;
  }

  async findAll(): Promise<Vehicle[]> {
    this.logger.log('Fetching all vehicles');

    const vehicles = await this.vehiclesRepository.findAll();

    this.logger.log(
      { vehiclesTotal: vehicles.length },
      'Vehicles fetched successfully',
    );

    return vehicles;
  }

  async findOne(id: string): Promise<Vehicle> {
    this.logger.log({ vehicleId: id }, 'Fetching vehicle by id');

    const vehicle = await this.vehiclesRepository.findById(id);

    if (!vehicle) {
      this.logger.warn({ vehicleId: id }, 'Vehicle not found');
      throw new NotFoundException(`Veículo com id ${id} não encontrado`);
    }

    this.logger.log({ vehicleId: vehicle.id }, 'Vehicle fetched successfully');

    return vehicle;
  }

  async update(id: string, dto: UpdateVehicleDto): Promise<Vehicle> {
    this.logger.log(
      { vehicleId: id, fields: Object.keys(dto) },
      'Updating vehicle',
    );

    const vehicle = await this.vehiclesRepository.update(id, dto);

    this.logger.log({ vehicleId: vehicle.id }, 'Vehicle updated successfully');

    return vehicle;
  }

  async delete(id: string): Promise<Vehicle> {
    this.logger.log({ vehicleId: id }, 'Deleting vehicle');

    const vehicle = await this.vehiclesRepository.delete(id);

    this.logger.log({ vehicleId: id }, 'Vehicle deleted successfully');

    return vehicle;
  }
}
