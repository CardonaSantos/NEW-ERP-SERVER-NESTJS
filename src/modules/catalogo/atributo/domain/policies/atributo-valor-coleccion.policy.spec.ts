import { AtributoValorEntity } from '../entities/atributo-valor.entity';
import {
  AtributoValorInvalidoError,
  AtributoValorDuplicadoError,
} from '../errors/atributo-valor.errors';
import { validarAtributoValorColeccion } from './atributo-valor-coleccion.policy';

const item = (
  id: number,
  extra: Partial<Parameters<typeof AtributoValorEntity.create>[0]> = {},
  valor = 'V' + id,
) => AtributoValorEntity.create({ id, valor, ...extra });

describe('validarAtributoValorColeccion', () => {
  it('acepta una lista válida y una vacía', () => {
    expect(() => validarAtributoValorColeccion([])).not.toThrow();
    expect(() => validarAtributoValorColeccion([item(1)])).not.toThrow();
  });

  it('rechaza más de 100 elementos', () => {
    const muchos = Array.from({ length: 101 }, (_, i) => item(i + 1));

    expect(() => validarAtributoValorColeccion(muchos)).toThrow(
      AtributoValorInvalidoError,
    );
  });

  it('rechaza repetidos dentro de la lista', () => {
    expect(() =>
      validarAtributoValorColeccion([item(1, {}, '1111'), item(2, {}, '1111')]),
    ).toThrow(AtributoValorDuplicadoError);
  });
});
