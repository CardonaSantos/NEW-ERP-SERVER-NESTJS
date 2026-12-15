import { DomainError } from 'src/common/hexagonal/domain-error';

export class ClienteNoEncontradoError extends DomainError {
  readonly codigo = 'CLIENTE_NO_ENCONTRADO';
  readonly tipo = 'NO_ENCONTRADO';
  constructor() {
    super('Cliente no encontrado.');
  }
}

export class ClienteInvalidoError extends DomainError {
  readonly codigo = 'CLIENTE_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class ClienteReferenciaInvalidaError extends DomainError {
  readonly codigo = 'CLIENTE_REFERENCIA_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('El grupo de clientes no existe.');
  }
}

export class ClienteModificadoError extends DomainError {
  readonly codigo = 'CLIENTE_MODIFICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Otro usuario cambió el cliente. Recarga e inténtalo de nuevo.');
  }
}
