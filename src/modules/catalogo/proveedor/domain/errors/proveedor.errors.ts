import { DomainError } from 'src/common/hexagonal/domain-error';

export class ProveedorNoEncontradoError extends DomainError {
  readonly codigo = 'PROVEEDOR_NO_ENCONTRADO';
  readonly tipo = 'NO_ENCONTRADO';
  constructor() {
    super('Proveedor no encontrado.');
  }
}

export class ProveedorInvalidoError extends DomainError {
  readonly codigo = 'PROVEEDOR_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class ProveedorNitDuplicadoError extends DomainError {
  readonly codigo = 'PROVEEDOR_NIT_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Ya existe un proveedor con ese NIT.');
  }
}

export class ProveedorReferenciaInvalidaError extends DomainError {
  readonly codigo = 'PROVEEDOR_REFERENCIA_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('La afiliación al IVA o el régimen de ISR no existe.');
  }
}

export class ProveedorModificadoError extends DomainError {
  readonly codigo = 'PROVEEDOR_MODIFICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Otro usuario cambió el proveedor. Recarga e inténtalo de nuevo.');
  }
}

export class ProveedorVarianteInvalidaError extends DomainError {
  readonly codigo = 'PROVEEDOR_VARIANTE_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class ProveedorVarianteReferenciaInvalidaError extends DomainError {
  readonly codigo = 'PROVEEDOR_VARIANTE_REFERENCIA_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('Una de las variantes indicadas no existe.');
  }
}

export class ProveedorVariantePrincipalDuplicadoError extends DomainError {
  readonly codigo = 'PROVEEDOR_VARIANTE_PRINCIPAL_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Otra variante ya tiene a otro proveedor como principal.');
  }
}
