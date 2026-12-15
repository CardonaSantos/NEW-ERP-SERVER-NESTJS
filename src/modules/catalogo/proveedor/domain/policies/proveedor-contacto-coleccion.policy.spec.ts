import { ProveedorContactoEntity } from '../entities/proveedor-contacto.entity';
import { ProveedorContactoInvalidoError } from '../errors/proveedor-contacto.errors';
import { validarProveedorContactoColeccion } from './proveedor-contacto-coleccion.policy';

const item = (
  id: number,
  extra: Partial<Parameters<typeof ProveedorContactoEntity.create>[0]> = {},
) => ProveedorContactoEntity.create({ id, nombre: 'Ana', ...extra });

describe('validarProveedorContactoColeccion', () => {
  it('acepta una lista válida y una vacía', () => {
    expect(() => validarProveedorContactoColeccion([])).not.toThrow();
    expect(() => validarProveedorContactoColeccion([item(1)])).not.toThrow();
  });

  it('rechaza más de 50 elementos', () => {
    const muchos = Array.from({ length: 51 }, (_, i) => item(i + 1));

    expect(() => validarProveedorContactoColeccion(muchos)).toThrow(
      ProveedorContactoInvalidoError,
    );
  });

  it('rechaza dos principales', () => {
    const dos = [
      item(1, { esPrincipal: true }),
      item(2, { esPrincipal: true }),
    ];

    expect(() => validarProveedorContactoColeccion(dos)).toThrow(
      ProveedorContactoInvalidoError,
    );
    expect(() =>
      validarProveedorContactoColeccion([
        item(1, { esPrincipal: true }),
        item(2),
      ]),
    ).not.toThrow();
  });
});
