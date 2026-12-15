import { DomainError } from 'src/common/hexagonal/domain-error';

export class ProductoNoEncontradoError extends DomainError {
  readonly codigo = 'PRODUCTO_NO_ENCONTRADO';
  readonly tipo = 'NO_ENCONTRADO';
  constructor() {
    super('Producto no encontrado.');
  }
}

export class ProductoInvalidoError extends DomainError {
  readonly codigo = 'PRODUCTO_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class ProductoSlugDuplicadoError extends DomainError {
  readonly codigo = 'PRODUCTO_SLUG_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Ya existe un producto con ese slug.');
  }
}

export class ProductoReferenciaInvalidaError extends DomainError {
  readonly codigo = 'PRODUCTO_REFERENCIA_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('La categoría, la marca o la unidad no existe.');
  }
}

export class ProductoModificadoError extends DomainError {
  readonly codigo = 'PRODUCTO_MODIFICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Otro usuario cambió el producto. Recarga e inténtalo de nuevo.');
  }
}

export class ProductoCategoriaNoDisponibleError extends DomainError {
  readonly codigo = 'PRODUCTO_CATEGORIA_NO_DISPONIBLE';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('La categoría no existe o está inactiva.');
  }
}

export class ProductoMarcaNoDisponibleError extends DomainError {
  readonly codigo = 'PRODUCTO_MARCA_NO_DISPONIBLE';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('La marca no existe o está inactiva.');
  }
}

export class ProductoUnidadNoDisponibleError extends DomainError {
  readonly codigo = 'PRODUCTO_UNIDAD_NO_DISPONIBLE';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('La unidad no existe o está inactiva.');
  }
}
