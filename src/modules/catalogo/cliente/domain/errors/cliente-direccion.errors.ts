import { DomainError } from 'src/common/hexagonal/domain-error';

export class ClienteDireccionInvalidoError extends DomainError {
  readonly codigo = 'CLIENTE_DIRECCION_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class ClienteDireccionNoPerteneceError extends DomainError {
  readonly codigo = 'CLIENTE_DIRECCION_NO_PERTENECE';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('La dirección no pertenece a el cliente.');
  }
}

export class ClienteDireccionEnUsoError extends DomainError {
  readonly codigo = 'CLIENTE_DIRECCION_EN_USO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('La dirección ya se usa en otros registros y no se puede quitar.');
  }
}

export class ClienteDireccionReferenciaInvalidaError extends DomainError {
  readonly codigo = 'CLIENTE_DIRECCION_REFERENCIA_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('El departamento o el municipio no existe.');
  }
}
