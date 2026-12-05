import { PrismaService } from '../prisma/prisma.service';
import { CrearCotizacionDto } from './cotizaciones.dto';
import { CotizacionesService, referencia } from './cotizaciones.service';

const solicitud: CrearCotizacionDto = {
  nombre: 'Ana Pérez',
  email: 'Ana@Ejemplo.com',
  telefono: '300 123 4567',
  ciudad: 'Bogotá',
  canecasOleina: 10,
  canecasRbd: 0,
};

describe('CotizacionesService', () => {
  const create = jest.fn().mockResolvedValue({ numero: 7 });
  const service = new CotizacionesService({
    cotizacion: { create },
  } as unknown as PrismaService);

  beforeEach(() => create.mockClear());

  it('guarda la solicitud y devuelve su referencia', async () => {
    await expect(service.crear(solicitud)).resolves.toEqual({
      referencia: 'COT-0007',
    });
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: 'ana@ejemplo.com',
          canecas_oleina: 10,
        }) as unknown,
      }),
    );
  });

  it('exige al menos una caneca', async () => {
    await expect(
      service.crear({ ...solicitud, canecasOleina: 0 }),
    ).rejects.toThrow('cuántas canecas');
    expect(create).not.toHaveBeenCalled();
  });

  it('no guarda lo que llega con el campo trampa lleno', async () => {
    await service.crear({ ...solicitud, sitio: 'http://spam' });
    expect(create).not.toHaveBeenCalled();
  });

  it('formatea la referencia', () => {
    expect(referencia(12345)).toBe('COT-12345');
  });
});
