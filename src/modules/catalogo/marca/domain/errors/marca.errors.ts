import { DomainError } from 'src/common/hexagonal/domain-error';

export class MarcaNoEncontradaError extends DomainError {
  readonly codigo = 'MARCA_NO_ENCONTRADA';
  readonly tipo = 'NO_ENCONTRADO';
  constructor() {
    super('Marca no encontrada.');
  }
}

export class MarcaInvalidaError extends DomainError {
  readonly codigo = 'MARCA_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class MarcaNombreDuplicadoError extends DomainError {
  readonly codigo = 'MARCA_NOMBRE_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Ya existe una marca con ese nombre.');
  }
}

export class MarcaModificadaError extends DomainError {
  readonly codigo = 'MARCA_MODIFICADA';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Otro usuario cambió la marca. Recarga e inténtalo de nuevo.');
  }
}
