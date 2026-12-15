import { UnidadInvalidaError } from '../errors/unidad.errors';
import { UnidadEntity } from './unidad.entity';

const ahora = new Date('2026-12-15T12:00:00Z');
const despues = new Date('2026-12-16T12:00:00Z');

const nueva = () =>
  UnidadEntity.create({ codigo: ' caja ', nombre: ' Caja   de 12 ' }, ahora);

const hidratada = () =>
  UnidadEntity.hydrate({ ...nueva().toPrimitives(), id: 4 });

describe('UnidadEntity', () => {
  it('nace normalizada', () => {
    const p = nueva().toPrimitives();

    expect(p.codigo).toBe('CAJA');
    expect(p.nombre).toBe('Caja de 12');
    expect(p.activa).toBe(true);
    expect(p.creadoEn).toEqual(ahora);
  });

  it('rechaza un dato inválido', () => {
    const base = nueva().toPrimitives();

    expect(() =>
      UnidadEntity.create({ ...base, codigo: 'con espacio' }, ahora),
    ).toThrow(UnidadInvalidaError);
  });

  it('actualizar devuelve solo lo que cambió', () => {
    const x = hidratada();
    const igual = x.toPrimitives().codigo;

    expect(x.actualizar({ codigo: igual }, despues)).toEqual([]);
    expect(x.actualizadoEn).toEqual(ahora);

    expect(x.actualizar({ codigo: 'Fardo' }, despues)).toEqual(['codigo']);
    expect(x.actualizadoEn).toEqual(despues);
  });

  it('activar y desactivar avisan si hubo cambio', () => {
    const x = hidratada();

    expect(x.activar(despues)).toBe(false);
    expect(x.desactivar(despues)).toBe(true);
    expect(x.toPrimitives().activa).toBe(false);
    expect(x.desactivar(despues)).toBe(false);
    expect(x.activar(despues)).toBe(true);
    expect(x.toPrimitives().activa).toBe(true);
  });

  it('hydrate exige identificador', () => {
    expect(() => UnidadEntity.hydrate(nueva().toPrimitives())).toThrow(
      UnidadInvalidaError,
    );
  });
});
