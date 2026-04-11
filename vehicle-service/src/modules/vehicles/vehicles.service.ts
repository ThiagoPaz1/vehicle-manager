import { Injectable, NotFoundException } from '@nestjs/common';
import { Vehicle } from '../../../generated/prisma/client';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { VehiclesRepository } from './vehicles.repository';

@Injectable()
export class VehiclesService {
  constructor(private readonly vehiclesRepository: VehiclesRepository) {}

  create(dto: CreateVehicleDto): Promise<Vehicle> {
    return this.vehiclesRepository.create(dto);
  }

  findAll(): Promise<Vehicle[]> {
    return this.vehiclesRepository.findAll();
  }

  async findOne(id: string): Promise<Vehicle> {
    const vehicle = await this.vehiclesRepository.findById(id);

    if (!vehicle) {
      throw new NotFoundException(`Veículo com id ${id} não encontrado`);
    }

    return vehicle;
  }

  update(id: string, dto: UpdateVehicleDto): Promise<Vehicle> {
    return this.vehiclesRepository.update(id, dto);
  }

  delete(id: string): Promise<Vehicle> {
    return this.vehiclesRepository.delete(id);
  }
}
