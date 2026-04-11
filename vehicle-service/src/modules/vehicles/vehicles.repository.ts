import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { Vehicle } from '../../../generated/prisma/client';

@Injectable()
export class VehiclesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateVehicleDto): Promise<Vehicle> {
    try {
      return await this.prisma.vehicle.create({ data });
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const fields = (error.meta?.target as string[]) ?? [];
        throw new ConflictException(
          `Já existe um veículo com o(s) campo(s) duplicado(s): ${fields.join(', ')}`,
        );
      }
      throw error;
    }
  }

  findAll(): Promise<Vehicle[]> {
    return this.prisma.vehicle.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  findById(id: string): Promise<Vehicle | null> {
    return this.prisma.vehicle.findUnique({ where: { id } });
  }

  async update(id: string, data: UpdateVehicleDto): Promise<Vehicle> {
    try {
      return await this.prisma.vehicle.update({ where: { id }, data });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException(`Veículo com id ${id} não encontrado`);
        }
        if (error.code === 'P2002') {
          const fields = (error.meta?.target as string[]) ?? [];
          throw new ConflictException(
            `Já existe um veículo com o(s) campo(s) duplicado(s): ${fields.join(', ')}`,
          );
        }
      }
      throw error;
    }
  }

  async delete(id: string): Promise<Vehicle> {
    try {
      return await this.prisma.vehicle.delete({ where: { id } });
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Veículo com id ${id} não encontrado`);
      }
      throw error;
    }
  }
}
