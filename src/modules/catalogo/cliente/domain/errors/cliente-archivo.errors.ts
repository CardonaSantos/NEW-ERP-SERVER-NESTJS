import { DomainError } from 'src/common/hexagonal/domain-error';

export class ClienteArchivoInvalidoError extends DomainError {
  readonly codigo = 'CLIENTE_ARCHIVO_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}
