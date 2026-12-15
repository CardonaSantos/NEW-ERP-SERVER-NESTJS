import { ThrottlerModuleOptions } from '@nestjs/throttler';

import { THROTTLER_IDENTIDAD, THROTTLER_IP } from './acceso.decorators';
import { PeticionAutorizada } from './peticion-autorizada';

function normalizarCorreo(valor: unknown): string {
  if (typeof valor !== 'string') return '-';
  return valor.trim().toLowerCase().slice(0, 254) || '-';
}

/**
 * Contador de identidad: el usuario si ya está autenticado; si no, la IP y
 * el correo intentado. Una oficina entera sale por una sola IP: limitar
 * solo por IP bloquearía a todo el equipo al iniciar turno.
 */
function trackerIdentidad(req: Record<string, any>): string {
  const peticion = req as PeticionAutorizada & { body?: { correo?: unknown } };
  const usuarioId = peticion.autorizacion?.sesion.usuarioId;

  if (usuarioId) return `usuario:${usuarioId}`;

  return `anonimo:${peticion.ip}:${normalizarCorreo(peticion.body?.correo)}`;
}

/**
 * Almacenamiento en memoria: vale con una instancia. Con varias se cambia
 * por Redis (diseño de auth, "Infraestructura").
 */
export const opcionesLimiteIntentos: ThrottlerModuleOptions = {
  errorMessage: 'Demasiados intentos. Espera un momento e inténtalo de nuevo.',
  throttlers: [
    { name: THROTTLER_IP, ttl: 60_000, limit: 20 },
    {
      name: THROTTLER_IDENTIDAD,
      ttl: 60_000,
      limit: 5,
      getTracker: trackerIdentidad,
    },
  ],
};
