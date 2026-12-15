import { DomainError } from 'src/common/hexagonal/domain-error';

export class UnidadNoEncontradaError extends DomainError {
  readonly codigo = 'UNIDAD_NO_ENCONTRADA';
  readonly tipo = 'NO_ENCONTRADO';
  constructor() {
    super('Unidad de medida no encontrada.');
  }
}

export class UnidadInvalidaError extends DomainError {
  readonly codigo = 'UNIDAD_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class UnidadCodigoDuplicadoError extends DomainError {
  readonly codigo = 'UNIDAD_CODIGO_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Ya existe una unidad de medida con ese código.');
  }
}

export class UnidadModificadaError extends DomainError {
  readonly codigo = 'UNIDAD_MODIFICADA';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super(
      'Otro usuario cambió la unidad de medida. Recarga e inténtalo de nuevo.',
    );
  }
}
