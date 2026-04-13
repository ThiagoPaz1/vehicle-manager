import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuditsService } from './audits.service';
import { VehicleAudit } from './schemas/vehicle-audit.schema';

@ApiTags('audits')
@Controller('audits')
export class AuditsController {
  constructor(private readonly auditsService: AuditsService) {}

  @Get(':vehicleId')
  @ApiOperation({ summary: 'Consultar histórico de eventos de um veículo' })
  @ApiParam({
    name: 'vehicleId',
    description: 'ID do veículo',
    example: 'uuid-123',
  })
  @ApiResponse({
    status: 200,
    description: 'Histórico de eventos retornado com sucesso',
  })
  @ApiResponse({ status: 500, description: 'Erro interno do servidor' })
  async findByVehicleId(
    @Param('vehicleId') vehicleId: string,
  ): Promise<VehicleAudit[]> {
    return await this.auditsService.findByVehicleId(vehicleId);
  }
}
