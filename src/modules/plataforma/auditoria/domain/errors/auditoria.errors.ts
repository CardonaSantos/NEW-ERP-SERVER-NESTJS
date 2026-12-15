import { DomainError } from 'src/common/hexagonal/domain-error';

export class FiltroAuditoriaInvalidoError extends DomainError {
  readonly codigo = 'AUDITORIA_FILTRO_INVALIDO';
  readonly tipo = 'INVALIDO';
  constructor(mensaje: string) {
    super(mensaje);
  }
}
