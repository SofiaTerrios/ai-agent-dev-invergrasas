import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Permiso } from '../auth/decorators/permiso.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import {
  CambiarEstadoDto,
  CrearCotizacionDto,
  FiltroCotizacionesDto,
} from './cotizaciones.dto';
import { CotizacionesService } from './cotizaciones.service';
import { LimiteEnviosGuard } from './limite-envios.guard';

@Controller('api/cotizaciones')
export class CotizacionesController {
  constructor(private readonly cotizaciones: CotizacionesService) {}

  // Público: lo usa el formulario de la página principal
  @Post()
  @UseGuards(LimiteEnviosGuard)
  crear(@Body() dto: CrearCotizacionDto) {
    return this.cotizaciones.crear(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Permiso('cotizaciones', 'leer')
  listar(@Query() filtro: FiltroCotizacionesDto) {
    return this.cotizaciones.listar(filtro.estado);
  }

  @Patch(':id/estado')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Permiso('cotizaciones', 'gestionar')
  cambiarEstado(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CambiarEstadoDto,
  ) {
    return this.cotizaciones.cambiarEstado(id, dto.estado);
  }
}
