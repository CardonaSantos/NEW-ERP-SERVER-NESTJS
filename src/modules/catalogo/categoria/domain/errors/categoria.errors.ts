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

export class CategoriaPadreNoDisponibleError extends DomainError {
  readonly codigo = 'CATEGORIA_PADRE_NO_DISPONIBLE';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('La categoría padre no existe o está inactiva.');
  }
}

export class CategoriaCicloError extends DomainError {
  readonly codigo = 'CATEGORIA_CICLO';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('Una categoría no puede quedar dentro de sí misma ni de sus hijas.');
  }
}

export class CategoriaConHijasActivasError extends DomainError {
  readonly codigo = 'CATEGORIA_CON_HIJAS_ACTIVAS';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Desactiva primero las categorías hijas.');
  }
}
