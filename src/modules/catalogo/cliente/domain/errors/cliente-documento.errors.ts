import { DomainError } from 'src/common/hexagonal/domain-error';

export class ClienteDocumentoInvalidoError extends DomainError {
  readonly codigo = 'CLIENTE_DOCUMENTO_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class ClienteDocumentoNoPerteneceError extends DomainError {
  readonly codigo = 'CLIENTE_DOCUMENTO_NO_PERTENECE';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('El documento no pertenece a el cliente.');
  }
}

export class ClienteDocumentoEnUsoError extends DomainError {
  readonly codigo = 'CLIENTE_DOCUMENTO_EN_USO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('El documento ya se usa en otros registros y no se puede quitar.');
  }
}

export class ClienteDocumentoReferenciaInvalidaError extends DomainError {
  readonly codigo = 'CLIENTE_DOCUMENTO_REFERENCIA_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('Un dato de referencia no existe.');
  }
}

export class ClienteDocumentoDuplicadoError extends DomainError {
  readonly codigo = 'CLIENTE_DOCUMENTO_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Ese documento ya está registrado, en este cliente o en otro.');
  }
}
