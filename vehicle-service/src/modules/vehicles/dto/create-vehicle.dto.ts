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

export class CreateVehicleDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^[A-Z]{3}-?\d{4}$|^[A-Z]{3}\d[A-Z]\d{2}$/, {
    message: 'placa deve estar no formato AAA-0000 ou AAA0A00 (Mercosul)',
  })
  placa!: string;

  @IsString()
  @IsNotEmpty()
  @Length(17, 17, { message: 'chassi deve ter exatamente 17 caracteres' })
  chassi!: string;

  @IsNumberString({}, { message: 'renavam deve conter apenas números' })
  @Length(9, 11, { message: 'renavam deve ter entre 9 e 11 dígitos' })
  renavam!: string;

  @IsString()
  @IsNotEmpty()
  modelo!: string;

  @IsString()
  @IsNotEmpty()
  marca!: string;

  @IsInt({ message: 'ano deve ser um número inteiro' })
  @Min(1886, { message: 'ano inválido' })
  @Max(new Date().getFullYear() + 1, { message: 'ano inválido' })
  ano!: number;
}
