import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EstadoCotizacion } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CrearCotizacionDto } from './cotizaciones.dto';

export const referencia = (numero: number) =>
  `COT-${String(numero).padStart(4, '0')}`;

@Injectable()
export class CotizacionesService {
  constructor(private readonly prisma: PrismaService) {}

  async crear(dto: CrearCotizacionDto) {
    // Un bot llenó el campo oculto: se le responde bien, pero no se guarda
    if (dto.sitio) return { referencia: referencia(0) };
    if (dto.canecasOleina + dto.canecasRbd === 0) {
      throw new BadRequestException('Indica cuántas canecas necesitas');
    }
    const { numero } = await this.prisma.cotizacion.create({
      data: {
        nombre: dto.nombre,
        empresa: dto.empresa || null,
        email: dto.email.toLowerCase(),
        telefono: dto.telefono,
        ciudad: dto.ciudad,
        canecas_oleina: dto.canecasOleina,
        canecas_rbd: dto.canecasRbd,
        mensaje: dto.mensaje || null,
      },
      select: { numero: true },
    });
    return { referencia: referencia(numero) };
  }

  async listar(estado?: EstadoCotizacion) {
    const filas = await this.prisma.cotizacion.findMany({
      where: estado ? { estado } : {},
      orderBy: { created_at: 'desc' },
      take: 200,
    });
    return filas.map((fila) => ({
      ...fila,
      referencia: referencia(fila.numero),
    }));
  }

  async cambiarEstado(id: string, estado: EstadoCotizacion) {
    const existe = await this.prisma.cotizacion.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existe) throw new NotFoundException('Solicitud no encontrada');
    return this.prisma.cotizacion.update({ where: { id }, data: { estado } });
  }
}
