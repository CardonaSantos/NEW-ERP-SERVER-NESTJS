import { ClienteInvalidoError } from '../errors/cliente.errors';
import { ClienteEntity } from './cliente.entity';

const ahora = new Date('2026-12-15T12:00:00Z');
const despues = new Date('2026-12-16T12:00:00Z');

const nueva = () => ClienteEntity.create({ nombre: ' Ana   López ' }, ahora);

const hidratada = () =>
  ClienteEntity.hydrate({ ...nueva().toPrimitives(), id: 4 });

describe('ClienteEntity', () => {
  it('nace normalizada', () => {
    const p = nueva().toPrimitives();

    expect(p.nombre).toBe('Ana López');
    expect(p.activo).toBe(true);
    expect(p.creadoEn).toEqual(ahora);
  });

  it('rechaza un dato inválido', () => {
    const base = nueva().toPrimitives();

    expect(() => ClienteEntity.create({ ...base, nombre: '' }, ahora)).toThrow(
      ClienteInvalidoError,
    );
  });

  it('actualizar devuelve solo lo que cambió', () => {
    const x = hidratada();
    const igual = x.toPrimitives().nombre;

    expect(x.actualizar({ nombre: igual }, despues)).toEqual([]);
    expect(x.actualizadoEn).toEqual(ahora);

    expect(x.actualizar({ nombre: 'Ana Pérez' }, despues)).toEqual(['nombre']);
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
    expect(() => ClienteEntity.hydrate(nueva().toPrimitives())).toThrow(
      ClienteInvalidoError,
    );
  });
});
