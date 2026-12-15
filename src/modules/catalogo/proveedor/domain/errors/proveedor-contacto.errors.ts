import { DomainError } from 'src/common/hexagonal/domain-error';

export class ProveedorContactoInvalidoError extends DomainError {
  readonly codigo = 'PROVEEDOR_CONTACTO_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class ProveedorContactoNoPerteneceError extends DomainError {
  readonly codigo = 'PROVEEDOR_CONTACTO_NO_PERTENECE';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('El contacto no pertenece a el proveedor.');
  }
}

export class ProveedorContactoEnUsoError extends DomainError {
  readonly codigo = 'PROVEEDOR_CONTACTO_EN_USO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('El contacto ya se usa en otros registros y no se puede quitar.');
  }
}

export class ProveedorContactoReferenciaInvalidaError extends DomainError {
  readonly codigo = 'PROVEEDOR_CONTACTO_REFERENCIA_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('Un dato de referencia no existe.');
  }
}
