import { DomainError } from 'src/common/hexagonal/domain-error';

export class ProveedorCuentaInvalidoError extends DomainError {
  readonly codigo = 'PROVEEDOR_CUENTA_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class ProveedorCuentaNoPerteneceError extends DomainError {
  readonly codigo = 'PROVEEDOR_CUENTA_NO_PERTENECE';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('La cuenta bancaria no pertenece a el proveedor.');
  }
}

export class ProveedorCuentaEnUsoError extends DomainError {
  readonly codigo = 'PROVEEDOR_CUENTA_EN_USO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super(
      'La cuenta bancaria ya se usa en otros registros y no se puede quitar.',
    );
  }
}

export class ProveedorCuentaReferenciaInvalidaError extends DomainError {
  readonly codigo = 'PROVEEDOR_CUENTA_REFERENCIA_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('Un dato de referencia no existe.');
  }
}

export class ProveedorCuentaDuplicadoError extends DomainError {
  readonly codigo = 'PROVEEDOR_CUENTA_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Esa cuenta bancaria ya está en la lista.');
  }
}
