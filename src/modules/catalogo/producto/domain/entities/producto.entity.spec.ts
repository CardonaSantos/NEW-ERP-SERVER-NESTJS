import { TipoProducto } from '../enums/tipo-producto.enum';
import { ProductoInvalidoError } from '../errors/producto.errors';
import { ProductoEntity } from './producto.entity';

const ahora = new Date('2026-12-15T12:00:00Z');
const despues = new Date('2026-12-16T12:00:00Z');

const nueva = () =>
  ProductoEntity.create(
    { nombre: ' Martillo   de uña ', categoriaId: 3, unidadBaseId: 1 },
    ahora,
  );

const hidratada = () =>
  ProductoEntity.hydrate({ ...nueva().toPrimitives(), id: 4 });

describe('ProductoEntity', () => {
  it('nace normalizada', () => {
    const p = nueva().toPrimitives();

    expect(p.nombre).toBe('Martillo de uña');
    expect(p.categoriaId).toBe(3);
    expect(p.unidadBaseId).toBe(1);
    expect(p.activo).toBe(true);
    expect(p.creadoEn).toEqual(ahora);
  });

  it('rechaza un dato inválido', () => {
    const base = nueva().toPrimitives();

    expect(() => ProductoEntity.create({ ...base, nombre: '' }, ahora)).toThrow(
      ProductoInvalidoError,
    );
  });

  it('actualizar devuelve solo lo que cambió', () => {
    const x = hidratada();
    const igual = x.toPrimitives().nombre;

    expect(x.actualizar({ nombre: igual }, despues)).toEqual([]);
    expect(x.actualizadoEn).toEqual(ahora);

    expect(x.actualizar({ nombre: 'Martillo de bola' }, despues)).toEqual([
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
    expect(() => ProductoEntity.hydrate(nueva().toPrimitives())).toThrow(
      ProductoInvalidoError,
    );
  });

  it('un servicio o un kit no lleva serie ni lote', () => {
    for (const tipo of [TipoProducto.SERVICIO, TipoProducto.KIT]) {
      expect(() =>
        ProductoEntity.create(
          {
            nombre: 'X',
            categoriaId: 1,
            unidadBaseId: 1,
            tipo,
            manejaSerie: true,
          },
          ahora,
        ),
      ).toThrow(ProductoInvalidoError);
    }
    expect(() =>
      hidratada().actualizar(
        { tipo: TipoProducto.SERVICIO, manejaLote: true },
        despues,
      ),
    ).toThrow(ProductoInvalidoError);
  });

  it('debe poder venderse o comprarse', () => {
    expect(() =>
      ProductoEntity.create(
        {
          nombre: 'X',
          categoriaId: 1,
          unidadBaseId: 1,
          seVende: false,
          seCompra: false,
        },
        ahora,
      ),
    ).toThrow(ProductoInvalidoError);

    const x = hidratada();
    expect(x.actualizar({ seVende: false }, despues)).toEqual(['seVende']);
    expect(() => x.actualizar({ seCompra: false }, despues)).toThrow(
      ProductoInvalidoError,
    );
  });
});
