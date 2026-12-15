import { CategoriaInvalidaError } from '../errors/categoria.errors';
import { CategoriaEntity } from './categoria.entity';

const ahora = new Date('2026-12-15T12:00:00Z');
const despues = new Date('2026-12-16T12:00:00Z');

const nueva = () =>
  CategoriaEntity.create(
    { nombre: ' Herramientas   manuales ', slug: undefined },
    ahora,
  );

const hidratada = () =>
  CategoriaEntity.hydrate({ ...nueva().toPrimitives(), id: 4 });

describe('CategoriaEntity', () => {
  it('nace normalizada', () => {
    const p = nueva().toPrimitives();

    expect(p.nombre).toBe('Herramientas manuales');
    expect(p.slug).toBe('herramientas-manuales');
    expect(p.activa).toBe(true);
    expect(p.creadoEn).toEqual(ahora);
  });

  it('rechaza un dato inválido', () => {
    const base = nueva().toPrimitives();

    expect(() =>
      CategoriaEntity.create({ ...base, nombre: '' }, ahora),
    ).toThrow(CategoriaInvalidaError);
  });

  it('actualizar devuelve solo lo que cambió', () => {
    const x = hidratada();
    const igual = x.toPrimitives().nombre;

    expect(x.actualizar({ nombre: igual }, despues)).toEqual([]);
    expect(x.actualizadoEn).toEqual(ahora);

    expect(x.actualizar({ nombre: 'Ferretería' }, despues)).toEqual(['nombre']);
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
    expect(() => CategoriaEntity.hydrate(nueva().toPrimitives())).toThrow(
      CategoriaInvalidaError,
    );
  });
});
