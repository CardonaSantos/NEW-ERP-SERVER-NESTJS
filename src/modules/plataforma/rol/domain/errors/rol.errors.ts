import { DomainError } from 'src/common/hexagonal/domain-error';

export class RolNoEncontradoError extends DomainError {
  readonly codigo = 'ROL_NO_ENCONTRADO';
  readonly tipo = 'NO_ENCONTRADO';
  constructor() {
    super('Rol no encontrado.');
  }
}

export class RolInvalidoError extends DomainError {
  readonly codigo = 'ROL_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class RolNombreDuplicadoError extends DomainError {
  readonly codigo = 'ROL_NOMBRE_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Ya existe un rol con ese nombre.');
  }
}

export class PermisoNoDisponibleError extends DomainError {
  readonly codigo = 'ROL_PERMISO_NO_DISPONIBLE';
  readonly tipo = 'INVALIDO';
  constructor() {
    super('Uno o más permisos no existen o su módulo no está activo.');
  }
}

export class RolSistemaProtegidoError extends DomainError {
  readonly codigo = 'ROL_SISTEMA_PROTEGIDO';
  readonly tipo = 'CONFLICTO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class RolConUsuariosError extends DomainError {
  readonly codigo = 'ROL_CON_USUARIOS';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super(
      'El rol está asignado a usuarios. Cámbiales el rol antes de borrarlo.',
    );
  }
}

export class RolModificadoError extends DomainError {
  readonly codigo = 'ROL_MODIFICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Otro usuario cambió el rol. Recarga e inténtalo de nuevo.');
  }
}
