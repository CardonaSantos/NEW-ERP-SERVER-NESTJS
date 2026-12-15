import { TipoDocumentoCliente } from '../enums/tipo-documento-cliente.enum';
import { ClienteDocumentoEntity } from '../entities/cliente-documento.entity';
import {
  ClienteDocumentoInvalidoError,
  ClienteDocumentoDuplicadoError,
} from '../errors/cliente-documento.errors';
import { validarClienteDocumentoColeccion } from './cliente-documento-coleccion.policy';

const item = (
  id: number,
  extra: Partial<Parameters<typeof ClienteDocumentoEntity.create>[0]> = {},
  numero = String(1000 + id),
) =>
  ClienteDocumentoEntity.create({
    id,
    tipo: TipoDocumentoCliente.NIT,
    numero,
    ...extra,
  });

describe('validarClienteDocumentoColeccion', () => {
  it('acepta una lista válida y una vacía', () => {
    expect(() => validarClienteDocumentoColeccion([])).not.toThrow();
    expect(() => validarClienteDocumentoColeccion([item(1)])).not.toThrow();
  });

  it('rechaza más de 10 elementos', () => {
    const muchos = Array.from({ length: 11 }, (_, i) => item(i + 1));

    expect(() => validarClienteDocumentoColeccion(muchos)).toThrow(
      ClienteDocumentoInvalidoError,
    );
  });

  it('rechaza dos principales', () => {
    const dos = [item(1, { esFiscal: true }), item(2, { esFiscal: true })];

    expect(() => validarClienteDocumentoColeccion(dos)).toThrow(
      ClienteDocumentoInvalidoError,
    );
    expect(() =>
      validarClienteDocumentoColeccion([item(1, { esFiscal: true }), item(2)]),
    ).not.toThrow();
  });

  it('rechaza repetidos dentro de la lista', () => {
    expect(() =>
      validarClienteDocumentoColeccion([
        item(1, {}, '1111'),
        item(2, {}, '1111'),
      ]),
    ).toThrow(ClienteDocumentoDuplicadoError);
  });
});
