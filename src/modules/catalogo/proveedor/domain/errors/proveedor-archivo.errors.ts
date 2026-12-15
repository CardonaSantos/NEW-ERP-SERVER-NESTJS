import { DomainError } from 'src/common/hexagonal/domain-error';

export class ProveedorArchivoInvalidoError extends DomainError {
  readonly codigo = 'PROVEEDOR_ARCHIVO_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}
