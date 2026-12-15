import { DomainError } from 'src/common/hexagonal/domain-error';

export class AtributoNoEncontradoError extends DomainError {
  readonly codigo = 'ATRIBUTO_NO_ENCONTRADO';
  readonly tipo = 'NO_ENCONTRADO';
  constructor() {
    super('Atributo no encontrado.');
  }
}

export class AtributoInvalidoError extends DomainError {
  readonly codigo = 'ATRIBUTO_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class AtributoNombreDuplicadoError extends DomainError {
  readonly codigo = 'ATRIBUTO_NOMBRE_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Ya existe un atributo con ese nombre.');
  }
}

export class AtributoModificadoError extends DomainError {
  readonly codigo = 'ATRIBUTO_MODIFICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Otro usuario cambió el atributo. Recarga e inténtalo de nuevo.');
  }
}
