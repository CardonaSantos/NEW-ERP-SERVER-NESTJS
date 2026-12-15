import {
  ProductoInvalidoError,
  ProductoMatrizDemasiadoGrandeError,
} from '../errors/producto.errors';
import {
  combinaciones,
  fragmentoDeSku,
  llaveDeCombinacion,
  normalizarAtributos,
  normalizarComponentes,
  normalizarIds,
  normalizarUnidadesAlternas,
  normalizarValoresDeVariante,
} from './configuracion-producto.policy';

describe('configuración del producto', () => {
  it('normalizarIds rechaza repetidos, inválidos y excesos', () => {
    expect(normalizarIds([3, 1, 2], 'Ids', 5)).toEqual([3, 1, 2]);
    expect(() => normalizarIds([1, 1], 'Ids', 5)).toThrow(
      ProductoInvalidoError,
    );
    expect(() => normalizarIds([0], 'Ids', 5)).toThrow(ProductoInvalidoError);
    expect(() => normalizarIds([1, 2, 3], 'Ids', 2)).toThrow(
      ProductoInvalidoError,
    );
  });

  it('unidades alternas: distintas de la base, sin repetir y con factor positivo', () => {
    expect(
      normalizarUnidadesAlternas([{ unidadId: 2, factor: 12.34567 }], 1),
    ).toEqual([{ unidadId: 2, factor: 12.3457 }]);
    expect(() =>
      normalizarUnidadesAlternas([{ unidadId: 1, factor: 2 }], 1),
    ).toThrow(ProductoInvalidoError);
    expect(() =>
      normalizarUnidadesAlternas([{ unidadId: 2, factor: 0 }], 1),
    ).toThrow(ProductoInvalidoError);
    expect(() =>
      normalizarUnidadesAlternas(
        [
          { unidadId: 2, factor: 1 },
          { unidadId: 2, factor: 3 },
        ],
        1,
      ),
    ).toThrow(ProductoInvalidoError);
  });

  it('atributos: sin repetir y con la posición como orden por defecto', () => {
    expect(
      normalizarAtributos([
        { atributoId: 5, orden: undefined as never },
        { atributoId: 6, orden: 9 },
      ]),
    ).toEqual([
      { atributoId: 5, orden: 0 },
      { atributoId: 6, orden: 9 },
    ]);
    expect(() =>
      normalizarAtributos([
        { atributoId: 5, orden: 0 },
        { atributoId: 5, orden: 1 },
      ]),
    ).toThrow(ProductoInvalidoError);
  });

  it('componentes: un kit no se contiene a sí mismo y la cantidad es positiva', () => {
    expect(
      normalizarComponentes(
        [{ varianteId: 9, unidadId: null, cantidad: 2 }],
        [1],
      ),
    ).toEqual([{ varianteId: 9, unidadId: null, cantidad: 2 }]);
    expect(() =>
      normalizarComponentes(
        [{ varianteId: 1, unidadId: null, cantidad: 2 }],
        [1],
      ),
    ).toThrow(ProductoInvalidoError);
    expect(() =>
      normalizarComponentes(
        [{ varianteId: 9, unidadId: null, cantidad: -1 }],
        [1],
      ),
    ).toThrow(ProductoInvalidoError);
  });

  it('valores de variante: solo de atributos del producto, uno por atributo', () => {
    expect(
      normalizarValoresDeVariante(
        [{ atributoId: 1, atributoValorId: 10 }],
        [1, 2],
      ),
    ).toHaveLength(1);
    expect(() =>
      normalizarValoresDeVariante(
        [{ atributoId: 3, atributoValorId: 10 }],
        [1, 2],
      ),
    ).toThrow(ProductoInvalidoError);
  });

  it('combinaciones: producto cartesiano con tope', () => {
    const c = combinaciones([
      { atributoId: 1, valorIds: [10, 11] },
      { atributoId: 2, valorIds: [20, 21, 22] },
    ]);
    expect(c).toHaveLength(6);
    expect(c[0]).toEqual([
      { atributoId: 1, atributoValorId: 10 },
      { atributoId: 2, atributoValorId: 20 },
    ]);

    expect(() => combinaciones([])).toThrow(ProductoInvalidoError);
    expect(() => combinaciones([{ atributoId: 1, valorIds: [] }])).toThrow(
      ProductoInvalidoError,
    );
    const muchos = Array.from({ length: 15 }, (_, i) => i + 1);
    expect(() =>
      combinaciones([
        { atributoId: 1, valorIds: muchos },
        { atributoId: 2, valorIds: muchos },
      ]),
    ).toThrow(ProductoMatrizDemasiadoGrandeError);
  });

  it('la llave de una combinación no depende del orden', () => {
    expect(
      llaveDeCombinacion([
        { atributoId: 2, atributoValorId: 20 },
        { atributoId: 1, atributoValorId: 10 },
      ]),
    ).toBe('1:10|2:20');
  });

  it('el fragmento de SKU sale en mayúsculas y sin tildes', () => {
    expect(fragmentoDeSku('Azul marino')).toBe('AZULMARINO');
    expect(fragmentoDeSku('Pequeño (S)')).toBe('PEQUENOS');
  });
});
