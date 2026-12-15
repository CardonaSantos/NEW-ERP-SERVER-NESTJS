import {
  VarianteInvalidaError,
  VariantePredeterminadaError,
} from '../errors/producto-variante.errors';
import {
  ProductoVarianteEntity,
  skuPredeterminado,
} from './producto-variante.entity';

const ahora = new Date('2026-12-15T12:00:00Z');
const despues = new Date('2026-12-16T12:00:00Z');

const nueva = (extra = {}) =>
  ProductoVarianteEntity.create(
    { productoId: 7, sku: ' ab-1 ', ...extra },
    ahora,
  );

const hidratada = (extra = {}) =>
  ProductoVarianteEntity.hydrate({ ...nueva(extra).toPrimitives(), id: 3 });

describe('ProductoVarianteEntity', () => {
  it('normaliza el SKU y los códigos', () => {
    const p = nueva({
      codigos: [{ codigo: ' 7501 0001 ' }, { codigo: 'x1', tipo: 'ALTERNO' }],
    }).toPrimitives();

    expect(p.sku).toBe('AB-1');
    expect(p.codigos.map((c) => c.codigo)).toEqual(['75010001', 'X1']);
    expect(p.activa).toBe(true);
  });

  it('la predeterminada puede nacer sin SKU', () => {
    const p = ProductoVarianteEntity.create(
      { productoId: 12, esPredeterminada: true },
      ahora,
    ).toPrimitives();

    expect(p.sku).toBe(skuPredeterminado(12));
    expect(p.sku).toBe('P000012');
  });

  it('las demás exigen SKU', () => {
    expect(() =>
      ProductoVarianteEntity.create({ productoId: 1 }, ahora),
    ).toThrow(VarianteInvalidaError);
  });

  it('rechaza SKU, medidas y códigos inválidos', () => {
    expect(() => nueva({ sku: '¿?' })).toThrow(VarianteInvalidaError);
    expect(() => nueva({ pesoGramos: 0 })).toThrow(VarianteInvalidaError);
    expect(() => nueva({ largoCm: -1 })).toThrow(VarianteInvalidaError);
    expect(() =>
      nueva({ codigos: [{ codigo: 'A' }, { codigo: ' a ' }] }),
    ).toThrow(VarianteInvalidaError);
  });

  it('actualizar devuelve solo lo que cambió', () => {
    const x = hidratada({ codigos: [{ codigo: 'A1' }] });

    expect(
      x.actualizar({ sku: 'ab-1', codigos: [{ codigo: 'a1' }] }, despues),
    ).toEqual([]);
    expect(x.actualizadoEn).toEqual(ahora);

    expect(x.actualizar({ nombre: 'M / Negro', codigos: [] }, despues)).toEqual(
      ['nombre', 'codigos'],
    );
    expect(x.actualizadoEn).toEqual(despues);
  });

  it('la predeterminada no se desactiva', () => {
    const x = hidratada({ esPredeterminada: true });
    expect(() => x.desactivar(despues)).toThrow(VariantePredeterminadaError);
  });

  it('activar y desactivar avisan si hubo cambio', () => {
    const x = hidratada();

    expect(x.activar(despues)).toBe(false);
    expect(x.desactivar(despues)).toBe(true);
    expect(x.toPrimitives().desactivadaEn).toEqual(despues);
    expect(x.desactivar(despues)).toBe(false);
    expect(x.activar(despues)).toBe(true);
    expect(x.toPrimitives().desactivadaEn).toBeNull();
  });
});
