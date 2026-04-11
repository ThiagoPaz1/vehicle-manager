import {
  IsString,
  IsInt,
  IsNotEmpty,
  Min,
  Max,
  Matches,
  Length,
  IsNumberString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateVehicleDto {
  @ApiProperty({
    example: 'ABC-1234',
    description: 'Placa do veículo (formato BR ou Mercosul)',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[A-Z]{3}-?\d{4}$|^[A-Z]{3}\d[A-Z]\d{2}$/, {
    message: 'placa deve estar no formato AAA-0000 ou AAA0A00 (Mercosul)',
  })
  placa!: string;

  @ApiProperty({
    example: '9BWZZZ377VT004251',
    description: 'Chassi do veículo (17 caracteres)',
  })
  @IsString()
  @IsNotEmpty()
  @Length(17, 17, { message: 'chassi deve ter exatamente 17 caracteres' })
  chassi!: string;

  @ApiProperty({
    example: '12345678901',
    description: 'RENAVAM do veículo (9 a 11 dígitos)',
  })
  @IsNumberString({}, { message: 'renavam deve conter apenas números' })
  @Length(9, 11, { message: 'renavam deve ter entre 9 e 11 dígitos' })
  renavam!: string;

  @ApiProperty({ example: 'Civic', description: 'Modelo do veículo' })
  @IsString()
  @IsNotEmpty()
  modelo!: string;

  @ApiProperty({ example: 'Honda', description: 'Marca do veículo' })
  @IsString()
  @IsNotEmpty()
  marca!: string;

  @ApiProperty({ example: 2024, description: 'Ano de fabricação do veículo' })
  @IsInt({ message: 'ano deve ser um número inteiro' })
  @Min(1886, { message: 'ano inválido' })
  @Max(new Date().getFullYear() + 1, { message: 'ano inválido' })
  ano!: number;
}
