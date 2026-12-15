import { DomainError } from 'src/common/hexagonal/domain-error';

export class VarianteNoEncontradaError extends DomainError {
  readonly codigo = 'VARIANTE_NO_ENCONTRADA';
  readonly tipo = 'NO_ENCONTRADO';
  constructor() {
    super('Variante no encontrada.');
  }
}

export class VarianteInvalidaError extends DomainError {
  readonly codigo = 'VARIANTE_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class VarianteSkuDuplicadoError extends DomainError {
  readonly codigo = 'VARIANTE_SKU_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Ya existe una variante con ese SKU.');
  }
}

export class VarianteCodigoDuplicadoError extends DomainError {
  readonly codigo = 'VARIANTE_CODIGO_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Uno de los códigos ya pertenece a otra variante.');
  }
}

export class VarianteReferenciaInvalidaError extends DomainError {
  readonly codigo = 'VARIANTE_REFERENCIA_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('El producto o la unidad de un código no existe.');
  }
}

export class VarianteModificadaError extends DomainError {
  readonly codigo = 'VARIANTE_MODIFICADA';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Otro usuario cambió la variante. Recarga e inténtalo de nuevo.');
  }
}

export class VariantePredeterminadaError extends DomainError {
  readonly codigo = 'VARIANTE_PREDETERMINADA';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('La variante predeterminada no se puede desactivar.');
  }
}
