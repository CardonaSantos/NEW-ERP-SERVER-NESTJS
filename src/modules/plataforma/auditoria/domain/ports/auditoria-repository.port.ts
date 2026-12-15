import { EventoAuditoriaProps } from '../props/evento-auditoria.props';

export const AUDITORIA_REPOSITORY = Symbol('AUDITORIA_REPOSITORY');

/** Solo inserción: la BD rechaza UPDATE y DELETE con un trigger. */
export interface AuditoriaRepositoryPort {
  registrar(evento: EventoAuditoriaProps): Promise<void>;
}
