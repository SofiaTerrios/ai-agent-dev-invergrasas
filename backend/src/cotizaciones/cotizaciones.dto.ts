import { EstadoCotizacion } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const recortar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export const MAX_CANECAS = 10000;

export class CrearCotizacionDto {
  @Transform(recortar)
  @IsString()
  @IsNotEmpty({ message: 'Escribe tu nombre' })
  @MaxLength(80)
  nombre!: string;

  @IsOptional()
  @Transform(recortar)
  @IsString()
  @MaxLength(120)
  empresa?: string;

  @Transform(recortar)
  @IsEmail({}, { message: 'El correo no es válido' })
  @MaxLength(120)
  email!: string;

  @Transform(recortar)
  @Matches(/^\+?[\d\s()-]{7,20}$/, { message: 'El teléfono no es válido' })
  telefono!: string;

  @Transform(recortar)
  @IsString()
  @IsNotEmpty({ message: 'Escribe tu ciudad' })
  @MaxLength(80)
  ciudad!: string;

  @IsInt()
  @Min(0)
  @Max(MAX_CANECAS)
  canecasOleina!: number;

  @IsInt()
  @Min(0)
  @Max(MAX_CANECAS)
  canecasRbd!: number;

  @IsOptional()
  @Transform(recortar)
  @IsString()
  @MaxLength(600)
  mensaje?: string;

  // Campo trampa: está oculto en el formulario, solo lo llenan los bots
  @IsOptional()
  @IsString()
  @MaxLength(200)
  sitio?: string;
}

export class FiltroCotizacionesDto {
  @IsOptional()
  @IsEnum(EstadoCotizacion)
  estado?: EstadoCotizacion;
}

export class CambiarEstadoDto {
  @IsEnum(EstadoCotizacion)
  estado!: EstadoCotizacion;
}
