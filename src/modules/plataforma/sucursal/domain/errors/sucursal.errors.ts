import { DomainError } from 'src/common/hexagonal/domain-error';

export class SucursalNoEncontradaError extends DomainError {
  readonly codigo = 'SUCURSAL_NO_ENCONTRADA';
  readonly tipo = 'NO_ENCONTRADO';
  constructor() {
    super('Sucursal no encontrada.');
  }
}

export class SucursalInvalidaError extends DomainError {
  readonly codigo = 'SUCURSAL_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class SucursalCodigoDuplicadoError extends DomainError {
  readonly codigo = 'SUCURSAL_CODIGO_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Ya existe una sucursal con ese código.');
  }
}

export class SucursalEstablecimientoDuplicadoError extends DomainError {
  readonly codigo = 'SUCURSAL_ESTABLECIMIENTO_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Ya existe una sucursal con ese código de establecimiento SAT.');
  }
}

export class SucursalMunicipioInvalidoError extends DomainError {
  readonly codigo = 'SUCURSAL_MUNICIPIO_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('El municipio no pertenece al departamento elegido.');
  }
}

export class LimiteSucursalesAlcanzadoError extends DomainError {
  readonly codigo = 'LIMITE_SUCURSALES_ALCANZADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('La licencia no permite más sucursales activas.');
  }
}

export class SucursalModificadaError extends DomainError {
  readonly codigo = 'SUCURSAL_MODIFICADA';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Otro usuario cambió la sucursal. Recarga e inténtalo de nuevo.');
  }
}
