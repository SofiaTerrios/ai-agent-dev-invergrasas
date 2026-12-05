import { Module } from '@nestjs/common';
import { CotizacionesController } from './cotizaciones.controller';
import { CotizacionesService } from './cotizaciones.service';
import { LimiteEnviosGuard } from './limite-envios.guard';

@Module({
  controllers: [CotizacionesController],
  providers: [CotizacionesService, LimiteEnviosGuard],
})
export class CotizacionesModule {}
