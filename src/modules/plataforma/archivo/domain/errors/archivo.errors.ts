import { DomainError } from 'src/common/hexagonal/domain-error';

export class ArchivoNoEncontradoError extends DomainError {
  readonly codigo = 'ARCHIVO_NO_ENCONTRADO';
  readonly tipo = 'NO_ENCONTRADO';
  constructor() {
    super('Archivo no encontrado.');
  }
}

export class ArchivoInvalidoError extends DomainError {
  readonly codigo = 'ARCHIVO_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}

export class ArchivoEnUsoError extends DomainError {
  readonly codigo = 'ARCHIVO_EN_USO';
  readonly tipo = 'CONFLICTO';
  constructor() {
    super('El archivo está en uso. Quítalo primero de donde se usa.');
  }
}

export class ArchivoNoEsTuyoError extends DomainError {
  readonly codigo = 'ARCHIVO_NO_ES_TUYO';
  readonly tipo = 'PROHIBIDO';
  constructor() {
    super('Solo quien subió el archivo puede eliminarlo.');
  }
}

export class AlmacenamientoNoDisponibleError extends DomainError {
  readonly codigo = 'ALMACENAMIENTO_NO_DISPONIBLE';
  readonly tipo = 'EXTERNO';
  constructor(causa?: unknown) {
    super('El almacenamiento de archivos no está disponible.', { causa });
  }
}
