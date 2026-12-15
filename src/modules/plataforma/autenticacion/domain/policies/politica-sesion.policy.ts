import { PlataformaSesion } from '../enums/plataforma-sesion.enum';

const HORA_MS = 60 * 60 * 1000;
const DIA_MS = 24 * HORA_MS;

export type PoliticaSesion = {
  /** Vida de cada refresh token. */
  refreshMs: number;
  /** Sin refresh en este lapso, la sesión vence (deslizante). */
  inactividadMs: number;
  /** Tope duro desde el login; ningún refresh lo extiende. */
  absolutaMs: number;
};

/**
 * Diseño de auth: WEB 7 días por token, 12 h de inactividad, 7 días de
 * tope; POS 12 h de inactividad y 30 días de tope; ANDROID igual que el CRM.
 */
export const POLITICA_SESION: Record<PlataformaSesion, PoliticaSesion> = {
  [PlataformaSesion.WEB]: {
    refreshMs: 7 * DIA_MS,
    inactividadMs: 12 * HORA_MS,
    absolutaMs: 7 * DIA_MS,
  },
  [PlataformaSesion.ANDROID]: {
    refreshMs: 30 * DIA_MS,
    inactividadMs: 30 * DIA_MS,
    absolutaMs: 90 * DIA_MS,
  },
  [PlataformaSesion.POS]: {
    refreshMs: 7 * DIA_MS,
    inactividadMs: 12 * HORA_MS,
    absolutaMs: 30 * DIA_MS,
  },
};

/**
 * Un refresh ya canjeado que reaparece dentro de este margen es una carrera
 * benigna (dos pestañas a la vez): se rechaza sin revocar. Pasado el margen
 * es reutilización y se revoca la sesión completa.
 */
export const GRACIA_REUTILIZACION_MS = 30 * 1000;

export const mas = (base: Date, ms: number) => new Date(base.getTime() + ms);

export const minimo = (a: Date, b: Date) =>
  a.getTime() <= b.getTime() ? a : b;
