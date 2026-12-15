import { GrupoClienteInvalidoError } from '../errors/grupo-cliente.errors';
import { GrupoClienteEntity } from './grupo-cliente.entity';

const ahora = new Date('2026-12-15T12:00:00Z');
const despues = new Date('2026-12-16T12:00:00Z');

const nueva = () =>
  GrupoClienteEntity.create({ nombre: ' Mayoristas ' }, ahora);

const hidratada = () =>
  GrupoClienteEntity.hydrate({ ...nueva().toPrimitives(), id: 4 });

describe('GrupoClienteEntity', () => {
  it('nace normalizada', () => {
    const p = nueva().toPrimitives();

    expect(p.nombre).toBe('Mayoristas');
    expect(p.activo).toBe(true);
    expect(p.creadoEn).toEqual(ahora);
  });

  it('rechaza un dato inválido', () => {
    const base = nueva().toPrimitives();

    expect(() =>
      GrupoClienteEntity.create({ ...base, nombre: '' }, ahora),
    ).toThrow(GrupoClienteInvalidoError);
  });

  it('actualizar devuelve solo lo que cambió', () => {
    const x = hidratada();
    const igual = x.toPrimitives().nombre;

    expect(x.actualizar({ nombre: igual }, despues)).toEqual([]);
    expect(x.actualizadoEn).toEqual(ahora);

    expect(x.actualizar({ nombre: 'Distribuidores' }, despues)).toEqual([
      'nombre',
    ]);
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
    expect(() => GrupoClienteEntity.hydrate(nueva().toPrimitives())).toThrow(
      GrupoClienteInvalidoError,
    );
  });
});
