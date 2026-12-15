import { DomainError } from 'src/common/hexagonal/domain-error';

/** Un solo mensaje para cualquier fallo de login: no revela qué falló. */
export class CredencialesInvalidasError extends DomainError {
  readonly codigo = 'CREDENCIALES_INVALIDAS';
  readonly tipo = 'NO_AUTENTICADO';
  constructor() {
    super('Correo o contraseña incorrectos.');
  }
}

export class RefreshInvalidoError extends DomainError {
  readonly codigo = 'REFRESH_INVALIDO';
  readonly tipo = 'NO_AUTENTICADO';
  constructor() {
    super('Tu sesión expiró. Inicia sesión de nuevo.');
  }
}

export class SucursalNoAsignadaError extends DomainError {
  readonly codigo = 'SUCURSAL_NO_ASIGNADA';
  readonly tipo = 'PROHIBIDO';
  constructor() {
    super('No tienes acceso a esa sucursal o está inactiva.');
  }
}

export class SesionNoEncontradaError extends DomainError {
  readonly codigo = 'SESION_NO_ENCONTRADA';
  readonly tipo = 'NO_ENCONTRADO';
  constructor() {
    super('Sesión no encontrada.');
  }
}
