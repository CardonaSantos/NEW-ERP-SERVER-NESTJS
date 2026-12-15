import { MonedaCuenta } from '../enums/moneda-cuenta.enum';
import { TipoCuentaBancaria } from '../enums/tipo-cuenta-bancaria.enum';
import { ProveedorCuentaEntity } from '../entities/proveedor-cuenta.entity';
import {
  ProveedorCuentaInvalidoError,
  ProveedorCuentaDuplicadoError,
} from '../errors/proveedor-cuenta.errors';
import { validarProveedorCuentaColeccion } from './proveedor-cuenta-coleccion.policy';

const item = (
  id: number,
  extra: Partial<Parameters<typeof ProveedorCuentaEntity.create>[0]> = {},
  numero = String(1000 + id),
) => ProveedorCuentaEntity.create({ id, banco: 'Banco', numero, ...extra });

describe('validarProveedorCuentaColeccion', () => {
  it('acepta una lista válida y una vacía', () => {
    expect(() => validarProveedorCuentaColeccion([])).not.toThrow();
    expect(() => validarProveedorCuentaColeccion([item(1)])).not.toThrow();
  });

  it('rechaza más de 20 elementos', () => {
    const muchos = Array.from({ length: 21 }, (_, i) => item(i + 1));

    expect(() => validarProveedorCuentaColeccion(muchos)).toThrow(
      ProveedorCuentaInvalidoError,
    );
  });

  it('rechaza dos principales', () => {
    const dos = [
      item(1, { esPrincipal: true }),
      item(2, { esPrincipal: true }),
    ];

    expect(() => validarProveedorCuentaColeccion(dos)).toThrow(
      ProveedorCuentaInvalidoError,
    );
    expect(() =>
      validarProveedorCuentaColeccion([
        item(1, { esPrincipal: true }),
        item(2),
      ]),
    ).not.toThrow();
  });

  it('rechaza repetidos dentro de la lista', () => {
    expect(() =>
      validarProveedorCuentaColeccion([
        item(1, {}, '1111'),
        item(2, {}, '1111'),
      ]),
    ).toThrow(ProveedorCuentaDuplicadoError);
  });
});
