import { ClienteDireccionEntity } from '../entities/cliente-direccion.entity';
import { ClienteDireccionInvalidoError } from '../errors/cliente-direccion.errors';
import { validarClienteDireccionColeccion } from './cliente-direccion-coleccion.policy';

const item = (
  id: number,
  extra: Partial<Parameters<typeof ClienteDireccionEntity.create>[0]> = {},
) => ClienteDireccionEntity.create({ id, direccion: 'Zona 1', ...extra });

describe('validarClienteDireccionColeccion', () => {
  it('acepta una lista válida y una vacía', () => {
    expect(() => validarClienteDireccionColeccion([])).not.toThrow();
    expect(() => validarClienteDireccionColeccion([item(1)])).not.toThrow();
  });

  it('rechaza más de 50 elementos', () => {
    const muchos = Array.from({ length: 51 }, (_, i) => item(i + 1));

    expect(() => validarClienteDireccionColeccion(muchos)).toThrow(
      ClienteDireccionInvalidoError,
    );
  });

  it('rechaza dos principales', () => {
    const dos = [
      item(1, { esPrincipal: true }),
      item(2, { esPrincipal: true }),
    ];

    expect(() => validarClienteDireccionColeccion(dos)).toThrow(
      ClienteDireccionInvalidoError,
    );
    expect(() =>
      validarClienteDireccionColeccion([
        item(1, { esPrincipal: true }),
        item(2),
      ]),
    ).not.toThrow();
  });
});
