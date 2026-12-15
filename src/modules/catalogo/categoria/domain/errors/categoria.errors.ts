import { DomainError } from 'src/common/hexagonal/domain-error';

export class CategoriaNoEncontradaError extends DomainError {
  readonly codigo = 'CATEGORIA_NO_ENCONTRADA';
  readonly tipo = 'NO_ENCONTRADO';
  constructor() {
    super('Categoría no encontrada.');
  }
}

export class CategoriaInvalidaError extends DomainError {
  readonly codigo = 'CATEGORIA_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class CategoriaNombreDuplicadoError extends DomainError {
  readonly codigo = 'CATEGORIA_NOMBRE_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Ya existe una categoría con ese nombre.');
  }
}

export class CategoriaSlugDuplicadoError extends DomainError {
  readonly codigo = 'CATEGORIA_SLUG_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Ya existe una categoría con ese slug.');
  }
}

export class CategoriaReferenciaInvalidaError extends DomainError {
  readonly codigo = 'CATEGORIA_REFERENCIA_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('La categoría padre no existe.');
  }
}

export class CategoriaModificadaError extends DomainError {
  readonly codigo = 'CATEGORIA_MODIFICADA';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Otro usuario cambió la categoría. Recarga e inténtalo de nuevo.');
  }
}
