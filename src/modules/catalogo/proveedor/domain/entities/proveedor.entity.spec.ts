import { ProveedorInvalidoError } from '../errors/proveedor.errors';
import { ProveedorEntity } from './proveedor.entity';

const ahora = new Date('2026-12-15T12:00:00Z');
const despues = new Date('2026-12-16T12:00:00Z');

const nueva = () =>
  ProveedorEntity.create(
    { razonSocial: ' Distribuidora   Norte ', nit: '123456-7' },
    ahora,
  );

const hidratada = () =>
  ProveedorEntity.hydrate({ ...nueva().toPrimitives(), id: 4 });

describe('ProveedorEntity', () => {
  it('nace normalizada', () => {
    const p = nueva().toPrimitives();

    expect(p.razonSocial).toBe('Distribuidora Norte');
    expect(p.nit).toBe('1234567');
    expect(p.activo).toBe(true);
    expect(p.creadoEn).toEqual(ahora);
  });

  it('rechaza un dato inválido', () => {
    const base = nueva().toPrimitives();

    expect(() =>
      ProveedorEntity.create({ ...base, razonSocial: '' }, ahora),
    ).toThrow(ProveedorInvalidoError);
  });

  it('actualizar devuelve solo lo que cambió', () => {
    const x = hidratada();
    const igual = x.toPrimitives().razonSocial;

    expect(x.actualizar({ razonSocial: igual }, despues)).toEqual([]);
    expect(x.actualizadoEn).toEqual(ahora);

    expect(x.actualizar({ razonSocial: 'Distribuidora Sur' }, despues)).toEqual(
      ['razonSocial'],
    );
    expect(x.actualizadoEn).toEqual(despues);
  });

  it('activar y desactivar avisan si hubo cambio', () => {
    const x = hidratada();

    expect(x.activar(despues)).toBe(false);
    expect(x.desactivar(despues)).toBe(true);
    expect(x.toPrimitives().activo).toBe(false);
    expect(x.desactivar(despues)).toBe(false);
    expect(x.activar(despues)).toBe(true);
    expect(x.toPrimitives().activo).toBe(true);
  });

  it('hydrate exige identificador', () => {
    expect(() => ProveedorEntity.hydrate(nueva().toPrimitives())).toThrow(
      ProveedorInvalidoError,
    );
  });
});
