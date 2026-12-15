import { DomainError } from 'src/common/hexagonal/domain-error';

export class EmpresaNoConfiguradaError extends DomainError {
  readonly codigo = 'EMPRESA_NO_CONFIGURADA';
  readonly tipo = 'NO_ENCONTRADO';
  constructor() {
    super('La empresa aún no está configurada.');
  }
}

export class EmpresaInvalidaError extends DomainError {
  readonly codigo = 'EMPRESA_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class CatalogoFiscalNoValidoError extends DomainError {
  readonly codigo = 'EMPRESA_CATALOGO_FISCAL_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class EmpresaModificadaError extends DomainError {
  readonly codigo = 'EMPRESA_MODIFICADA';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Otro usuario cambió la empresa. Recarga e inténtalo de nuevo.');
  }
}
