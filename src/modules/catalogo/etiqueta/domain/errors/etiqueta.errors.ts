import { DomainError } from 'src/common/hexagonal/domain-error';

export class EtiquetaNoEncontradaError extends DomainError {
  readonly codigo = 'ETIQUETA_NO_ENCONTRADA';
  readonly tipo = 'NO_ENCONTRADO';
  constructor() {
    super('Etiqueta no encontrada.');
  }
}

export class EtiquetaInvalidaError extends DomainError {
  readonly codigo = 'ETIQUETA_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class EtiquetaNombreDuplicadoError extends DomainError {
  readonly codigo = 'ETIQUETA_NOMBRE_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Ya existe una etiqueta con ese nombre.');
  }
}

export class EtiquetaEnUsoError extends DomainError {
  readonly codigo = 'ETIQUETA_EN_USO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('La etiqueta ya está en uso y no se puede eliminar.');
  }
}

export class EtiquetaModificadaError extends DomainError {
  readonly codigo = 'ETIQUETA_MODIFICADA';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Otro usuario cambió la etiqueta. Recarga e inténtalo de nuevo.');
  }
}
