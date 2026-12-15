import { DomainError } from 'src/common/hexagonal/domain-error';

/** Errores de la cadena global de guards (estándar §6.1). */

export class NoAutenticadoError extends DomainError {
  readonly codigo = 'NO_AUTENTICADO';
  readonly tipo = 'NO_AUTENTICADO';
  constructor() {
    super('Tu sesión no es válida o expiró. Inicia sesión de nuevo.');
  }
}

export class CambioContrasenaRequeridoError extends DomainError {
  readonly codigo = 'CAMBIO_CONTRASENA_REQUERIDO';
  readonly tipo = 'PROHIBIDO';
  constructor() {
    super('Debes cambiar tu contraseña temporal antes de continuar.');
  }
}

export class LicenciaSuspendidaError extends DomainError {
  readonly codigo = 'LICENCIA_SUSPENDIDA';
  readonly tipo = 'PROHIBIDO';
  constructor() {
    super('La licencia de esta instalación está suspendida.');
  }
}

export class ModuloNoContratadoError extends DomainError {
  readonly codigo = 'MODULO_NO_CONTRATADO';
  readonly tipo = 'PROHIBIDO';
  constructor() {
    super('Este módulo no está contratado.');
  }
}

export class ProhibidoError extends DomainError {
  readonly codigo = 'PROHIBIDO';
  readonly tipo = 'PROHIBIDO';
  constructor() {
    super('No tiene permisos para esta operación.');
  }
}

export class SucursalRequeridaError extends DomainError {
  readonly codigo = 'SUCURSAL_REQUERIDA';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Elige una sucursal para continuar.');
  }
}
