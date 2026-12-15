import { DomainError } from 'src/common/hexagonal/domain-error';

export class GrupoClienteNoEncontradoError extends DomainError {
  readonly codigo = 'GRUPO_CLIENTE_NO_ENCONTRADO';
  readonly tipo = 'NO_ENCONTRADO';
  constructor() {
    super('Grupo de clientes no encontrado.');
  }
}

export class GrupoClienteInvalidoError extends DomainError {
  readonly codigo = 'GRUPO_CLIENTE_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class GrupoClienteNombreDuplicadoError extends DomainError {
  readonly codigo = 'GRUPO_CLIENTE_NOMBRE_DUPLICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('Ya existe un grupo de clientes con ese nombre.');
  }
}

export class GrupoClienteModificadoError extends DomainError {
  readonly codigo = 'GRUPO_CLIENTE_MODIFICADO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super(
      'Otro usuario cambió el grupo de clientes. Recarga e inténtalo de nuevo.',
    );
  }
}
