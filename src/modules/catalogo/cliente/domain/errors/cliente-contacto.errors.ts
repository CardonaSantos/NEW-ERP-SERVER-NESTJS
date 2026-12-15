import { DomainError } from 'src/common/hexagonal/domain-error';

export class ClienteContactoInvalidoError extends DomainError {
  readonly codigo = 'CLIENTE_CONTACTO_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class ClienteContactoNoPerteneceError extends DomainError {
  readonly codigo = 'CLIENTE_CONTACTO_NO_PERTENECE';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('El contacto no pertenece a el cliente.');
  }
}

export class ClienteContactoEnUsoError extends DomainError {
  readonly codigo = 'CLIENTE_CONTACTO_EN_USO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('El contacto ya se usa en otros registros y no se puede quitar.');
  }
}

export class ClienteContactoReferenciaInvalidaError extends DomainError {
  readonly codigo = 'CLIENTE_CONTACTO_REFERENCIA_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('Un dato de referencia no existe.');
  }
}
