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

export class ProductoSoloKitError extends DomainError {
  readonly codigo = 'PRODUCTO_SOLO_KIT';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('Solo un kit lleva componentes.');
  }
}

export class ProductoAtributoEnUsoError extends DomainError {
  readonly codigo = 'PRODUCTO_ATRIBUTO_EN_USO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super(
      'Una variante ya usa uno de los atributos que quieres quitar. Cambia primero los valores de esa variante.',
    );
  }
}

export class ProductoConfiguracionReferenciaInvalidaError extends DomainError {
  readonly codigo = 'PRODUCTO_CONFIGURACION_REFERENCIA_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor() {
    super(
      'Una etiqueta, unidad, atributo, valor o variante indicada no existe.',
    );
  }
}

export class ProductoMatrizDemasiadoGrandeError extends DomainError {
  readonly codigo = 'PRODUCTO_MATRIZ_DEMASIADO_GRANDE';
  readonly tipo = 'INVALIDO';
  constructor(maximo: number) {
    super(`La matriz genera más de ${maximo} variantes. Reduce los valores.`);
  }
}
