import { ClienteContactoEntity } from '../entities/cliente-contacto.entity';
import { ClienteContactoInvalidoError } from '../errors/cliente-contacto.errors';
import { validarClienteContactoColeccion } from './cliente-contacto-coleccion.policy';

const item = (
  id: number,
  extra: Partial<Parameters<typeof ClienteContactoEntity.create>[0]> = {},
) => ClienteContactoEntity.create({ id, nombre: 'Ana', ...extra });

describe('validarClienteContactoColeccion', () => {
  it('acepta una lista válida y una vacía', () => {
    expect(() => validarClienteContactoColeccion([])).not.toThrow();
    expect(() => validarClienteContactoColeccion([item(1)])).not.toThrow();
  });

  it('rechaza más de 50 elementos', () => {
    const muchos = Array.from({ length: 51 }, (_, i) => item(i + 1));

    expect(() => validarClienteContactoColeccion(muchos)).toThrow(
      ClienteContactoInvalidoError,
    );
  });

  it('rechaza dos principales', () => {
    const dos = [
      item(1, { esPrincipal: true }),
      item(2, { esPrincipal: true }),
    ];

    expect(() => validarClienteContactoColeccion(dos)).toThrow(
      ClienteContactoInvalidoError,
    );
    expect(() =>
      validarClienteContactoColeccion([
        item(1, { esPrincipal: true }),
        item(2),
      ]),
    ).not.toThrow();
  });
});
