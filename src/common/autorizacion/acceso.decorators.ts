import { applyDecorators, SetMetadata } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { Throttle } from '@nestjs/throttler';

import { partirClavePermiso } from 'src/common/modulos/manifiesto';

/**
 * Lo que exige una ruta (estándar §6.2). Toda ruta lleva exactamente uno de
 * `@Public()`, `@SoloAutenticado()` o `@Requiere(...)`; una ruta sin
 * ninguno se rechaza con 403 y el servidor no arranca (VerificadorRutas).
 */
export const ACCESO_RUTA = 'nova:acceso-ruta';

export type AccesoRuta =
  | { tipo: 'publico' }
  | { tipo: 'autenticado'; conContrasenaTemporal: boolean }
  | { tipo: 'permiso'; clave: string };

/** Login, salud y enlaces con su propia protección. */
export const Public = () =>
  SetMetadata<string, AccesoRuta>(ACCESO_RUTA, { tipo: 'publico' });

export type OpcionesSoloAutenticado = {
  /**
   * La ruta sirve también a quien entró con una contraseña temporal y aún
   * no la cambia (mi contexto, cambiar mi contraseña, cerrar sesión). El
   * resto de rutas le responde CAMBIO_CONTRASENA_REQUERIDO.
   */
  conContrasenaTemporal?: boolean;
};

/** Lo propio del usuario: mi perfil, mi contraseña, mis sesiones. */
export const SoloAutenticado = (opciones: OpcionesSoloAutenticado = {}) =>
  SetMetadata<string, AccesoRuta>(ACCESO_RUTA, {
    tipo: 'autenticado',
    conContrasenaTemporal: opciones.conContrasenaTemporal ?? false,
  });

/**
 * Todo lo demás. Recibe una constante del manifiesto
 * (`PERMISOS_PLATAFORMA.USUARIO_GESTIONAR`), nunca texto suelto.
 */
export const Requiere = (clave: string) => {
  // Una clave mal formada falla al cargar el controlador, no en una petición.
  partirClavePermiso(clave);

  return SetMetadata<string, AccesoRuta>(ACCESO_RUTA, {
    tipo: 'permiso',
    clave,
  });
};

export function leerAcceso(
  reflector: Reflector,
  context: ExecutionContext,
): AccesoRuta | undefined {
  return reflector.getAllAndOverride<AccesoRuta | undefined>(ACCESO_RUTA, [
    context.getHandler(),
    context.getClass(),
  ]);
}

// ---------------------------------------------------------------------------
// Límite de intentos (throttling). Solo corre en las rutas marcadas.
// ---------------------------------------------------------------------------

export const LIMITAR_INTENTOS = 'nova:limitar-intentos';

export const THROTTLER_IP = 'ip';
export const THROTTLER_IDENTIDAD = 'identidad';

const MINUTO_MS = 60_000;

export type TipoLimiteIntentos = 'login' | 'refresh' | 'contrasena';

const LIMITES: Record<
  TipoLimiteIntentos,
  Record<string, { limit: number; ttl: number; blockDuration?: number }>
> = {
  /** 5/min por IP y correo (bloqueo de 5 min), 20/min por IP. */
  login: {
    [THROTTLER_IP]: { limit: 20, ttl: MINUTO_MS },
    [THROTTLER_IDENTIDAD]: {
      limit: 5,
      ttl: MINUTO_MS,
      blockDuration: 5 * MINUTO_MS,
    },
  },
  /** Holgado: una oficina entera renueva detrás de una sola IP. */
  refresh: {
    [THROTTLER_IP]: { limit: 60, ttl: MINUTO_MS },
    [THROTTLER_IDENTIDAD]: { limit: 60, ttl: MINUTO_MS },
  },
  /** Rutas que verifican la contraseña actual: 10/min por usuario. */
  contrasena: {
    [THROTTLER_IP]: { limit: 20, ttl: MINUTO_MS },
    [THROTTLER_IDENTIDAD]: {
      limit: 10,
      ttl: MINUTO_MS,
      blockDuration: 5 * MINUTO_MS,
    },
  },
};

/** Limita los intentos de una ruta que recibe credenciales (CRM). */
export const LimitarIntentos = (tipo: TipoLimiteIntentos) =>
  applyDecorators(SetMetadata(LIMITAR_INTENTOS, tipo), Throttle(LIMITES[tipo]));
