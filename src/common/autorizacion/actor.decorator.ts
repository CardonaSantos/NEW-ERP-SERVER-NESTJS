import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

import { NoAutenticadoError } from './autorizacion.errors';
import type { HabilidadUsuario } from './habilidad';
import type { PeticionAutorizada } from './peticion-autorizada';

const MAX_USER_AGENT = 500;

/** IP y user-agent del cliente, para sesiones y bitácora. */
export type ClienteHttp = {
  /** `req.ip` con `trust proxy`; nunca `x-forwarded-for` a mano. */
  ip: string | null;

  userAgent: string | null;
};

/** Quién hace la petición, ya resuelto por la cadena (estándar §6.3). */
export type ActorHttp = ClienteHttp & {
  usuarioId: number;

  sesionId: string;

  sucursalActivaId: number | null;

  /** Opaca: solo viaja hasta infra para filtrar lecturas (§6.4). */
  habilidad: HabilidadUsuario;
};

export function construirClienteHttp(req: Request): ClienteHttp {
  const userAgent = req.headers?.['user-agent'];

  return {
    ip: req.ip?.trim() || null,
    userAgent:
      typeof userAgent === 'string' && userAgent.trim()
        ? userAgent.trim().slice(0, MAX_USER_AGENT)
        : null,
  };
}

export function construirActorHttp(req: PeticionAutorizada): ActorHttp {
  const contexto = req.autorizacion;

  if (!contexto?.habilidad) throw new NoAutenticadoError();

  return {
    usuarioId: contexto.sesion.usuarioId,
    sesionId: contexto.sesion.sesionId,
    sucursalActivaId: contexto.sesion.sucursalActivaId,
    habilidad: contexto.habilidad,
    ...construirClienteHttp(req),
  };
}

/** Inyecta el `ActorHttp` de una ruta autenticada. */
export const Actor = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): ActorHttp =>
    construirActorHttp(ctx.switchToHttp().getRequest<PeticionAutorizada>()),
);

/** IP y user-agent en rutas públicas (login, refresh). */
export const Cliente = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): ClienteHttp =>
    construirClienteHttp(ctx.switchToHttp().getRequest<Request>()),
);

/** Quién y desde dónde, para la bitácora de los casos de uso. */
export function origenDe(actor: ActorHttp): {
  usuarioId: number;
  ip: string | null;
  userAgent: string | null;
} {
  return {
    usuarioId: actor.usuarioId,
    ip: actor.ip,
    userAgent: actor.userAgent,
  };
}
