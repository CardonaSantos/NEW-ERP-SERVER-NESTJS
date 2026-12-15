import type { RegistrarAuditoriaInput } from '../../public/auditoria.facade.port';

/** Un evento de la bitácora tal como se guarda. */
export type EventoAuditoriaProps = RegistrarAuditoriaInput & {
  creadoEn: Date;
};
