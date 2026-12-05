import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import type { Request } from 'express';

export const MAX_ENVIOS = 5;
export const VENTANA_MS = 10 * 60 * 1000;

// Freno al abuso del formulario público: envíos por IP en una ventana de
// tiempo. Vive en memoria, así que se reinicia con el servidor.
@Injectable()
export class LimiteEnviosGuard implements CanActivate {
  private readonly envios = new Map<string, number[]>();

  canActivate(context: ExecutionContext): boolean {
    const ip = context.switchToHttp().getRequest<Request>().ip ?? 'sin-ip';
    const ahora = Date.now();
    // Se olvidan las IP sin envíos recientes para que el mapa no crezca
    for (const [clave, fechas] of this.envios) {
      if (ahora - fechas[fechas.length - 1] >= VENTANA_MS) {
        this.envios.delete(clave);
      }
    }
    const recientes = (this.envios.get(ip) ?? []).filter(
      (fecha) => ahora - fecha < VENTANA_MS,
    );
    if (recientes.length >= MAX_ENVIOS) {
      throw new HttpException(
        'Recibimos varias solicitudes seguidas. Intenta de nuevo en unos minutos.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    this.envios.set(ip, [...recientes, ahora]);
    return true;
  }
}
