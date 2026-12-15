import { DomainError } from 'src/common/hexagonal/domain-error';

export class AtributoValorInvalidoError extends DomainError {
  readonly codigo = 'ATRIBUTO_VALOR_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class AtributoValorNoPerteneceError extends DomainError {
  readonly codigo = 'ATRIBUTO_VALOR_NO_PERTENECE';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('El valor no pertenece a el atributo.');
  }
}

export class AtributoValorEnUsoError extends DomainError {
  readonly codigo = 'ATRIBUTO_VALOR_EN_USO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('El valor ya se usa en otros registros y no se puede quitar.');
  }
}

export class AtributoValorReferenciaInvalidaError extends DomainError {
  readonly codigo = 'ATRIBUTO_VALOR_REFERENCIA_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('Un dato de referencia no existe.');
  }
}

export class AtributoValorDuplicadoError extends DomainError {
  readonly codigo = 'ATRIBUTO_VALOR_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Hay dos valores iguales en el atributo.');
  }
}
