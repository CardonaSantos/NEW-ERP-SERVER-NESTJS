import { DomainError } from 'src/common/hexagonal/domain-error';

export class UsuarioNoEncontradoError extends DomainError {
  readonly codigo = 'USUARIO_NO_ENCONTRADO';
  readonly tipo = 'NO_ENCONTRADO';
  constructor() {
    super('Usuario no encontrado.');
  }
}

export class UsuarioInvalidoError extends DomainError {
  readonly codigo = 'USUARIO_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class UsuarioCorreoDuplicadoError extends DomainError {
  readonly codigo = 'USUARIO_CORREO_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Ya existe un usuario con ese correo.');
  }
}

export class ContrasenaInvalidaError extends DomainError {
  readonly codigo = 'CONTRASENA_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class ContrasenaActualIncorrectaError extends DomainError {
  readonly codigo = 'CONTRASENA_ACTUAL_INCORRECTA';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('La contraseña actual no es correcta.');
  }
}

export class AsignacionInvalidaError extends DomainError {
  readonly codigo = 'USUARIO_ASIGNACION_INVALIDA';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class LimiteUsuariosAlcanzadoError extends DomainError {
  readonly codigo = 'LIMITE_USUARIOS_ALCANZADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('La licencia no permite más usuarios activos.');
  }
}

export class SinAdministradorError extends DomainError {
  readonly codigo = 'USUARIO_ULTIMO_ADMINISTRADOR';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('La empresa no puede quedarse sin un administrador activo.');
  }
}

export class AccionSobreSiMismoError extends DomainError {
  readonly codigo = 'USUARIO_ACCION_SOBRE_SI_MISMO';
  readonly tipo = 'PROHIBIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class UsuarioModificadoError extends DomainError {
  readonly codigo = 'USUARIO_MODIFICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Otro usuario cambió esta cuenta. Recarga e inténtalo de nuevo.');
  }
}
