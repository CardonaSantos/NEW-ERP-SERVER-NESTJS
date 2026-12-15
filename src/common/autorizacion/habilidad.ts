import { subject } from '@casl/ability';
import { packRules } from '@casl/ability/extra';
import { accessibleBy, createPrismaAbility, PrismaAbility } from '@casl/prisma';

import { partirClavePermiso } from 'src/common/modulos/manifiesto';

import { ProhibidoError } from './autorizacion.errors';

/**
 * Un permiso que el usuario tiene por el rol de una de sus sucursales,
 * ya filtrado por módulos activos y sin permisos retirados.
 */
export type PermisoEfectivo = {
  clave: string;

  porSucursal: boolean;

  requiereAutorizacion: boolean;

  /** Sucursal de la asignación (UsuarioSucursal) que lo concede. */
  sucursalId: number;
};

declare const MARCA: unique symbol;

/**
 * Habilidad CASL del usuario en su sucursal activa. Es opaca fuera de este
 * archivo: la aplicación solo la pasa a infra para filtrar lecturas
 * (estándar §6.4) y nunca llama `can()`.
 */
export type HabilidadUsuario = { readonly [MARCA]: 'HabilidadUsuario' };

type AbilityInterna = PrismaAbility<[string, string]>;

type HabilidadInterna = {
  ability: AbilityInterna;
  /** Claves por sucursal que el usuario tiene en alguna de sus sucursales. */
  porSucursal: Set<string>;
};

const interna = (h: HabilidadUsuario) => h as unknown as HabilidadInterna;

/**
 * Reglas CASL de los permisos efectivos (diseño de auth, "Permisos con
 * CASL"): `caja.sesion.cerrar` → `{ action: 'cerrar', subject: 'caja.sesion' }`.
 *
 * - Permiso global (`porSucursal = false`): vale si el rol de cualquiera de
 *   sus sucursales lo tiene, sin condición.
 * - Permiso por sucursal: solo el rol de la sucursal activa, con la
 *   condición `{ sucursalId }` (sale tal cual en `accessibleBy`).
 */
export function construirHabilidad(
  permisos: PermisoEfectivo[],
  sucursalActivaId: number | null,
): HabilidadUsuario {
  const reglas = new Map<
    string,
    { action: string; subject: string; conditions?: { sucursalId: number } }
  >();
  const porSucursal = new Set<string>();

  for (const p of permisos) {
    const { recurso, accion } = partirClavePermiso(p.clave);

    if (!p.porSucursal) {
      reglas.set(p.clave, { action: accion, subject: recurso });
      continue;
    }

    porSucursal.add(p.clave);

    if (sucursalActivaId !== null && p.sucursalId === sucursalActivaId) {
      reglas.set(`${p.clave}@${p.sucursalId}`, {
        action: accion,
        subject: recurso,
        conditions: { sucursalId: p.sucursalId },
      });
    }
  }

  const habilidad: HabilidadInterna = {
    ability: createPrismaAbility<AbilityInterna>([...reglas.values()]),
    porSucursal,
  };

  return habilidad as unknown as HabilidadUsuario;
}

/** Solo la cadena de guards: ¿puede ejecutar la clave en esta sucursal? */
export function puede(
  habilidad: HabilidadUsuario,
  clave: string,
  sucursalActivaId: number | null,
): boolean {
  const { recurso, accion } = partirClavePermiso(clave);

  return interna(habilidad).ability.can(
    accion,
    subject(recurso, { sucursalId: sucursalActivaId ?? -1 }) as never,
  );
}

/** true si el permiso es por sucursal y lo tiene en alguna de las suyas. */
export function tienePorSucursal(
  habilidad: HabilidadUsuario,
  clave: string,
): boolean {
  return interna(habilidad).porSucursal.has(clave);
}

/** Reglas empaquetadas (`packRules`) para la UI (`/auth/me`). */
export function empaquetarReglas(habilidad: HabilidadUsuario): unknown[] {
  return packRules(interna(habilidad).ability.rules);
}

/**
 * `where` de Prisma con las condiciones que la habilidad pone a una clave
 * (estándar §6.4), vía `accessibleBy` de @casl/prisma. Solo en infra:
 *
 * @example
 * where: { AND: [filtroPrisma(input.habilidad, PERMISOS_CAJA.SESION_VER), where] }
 */
export function filtroPrisma(
  habilidad: HabilidadUsuario,
  clave: string,
): Record<string, unknown> {
  const { recurso, accion } = partirClavePermiso(clave);
  const { ability } = interna(habilidad);

  // Sin ninguna regla no hay filtro posible: nada es accesible.
  if (!ability.can(accion, recurso)) throw new ProhibidoError();

  return accessibleBy(ability, accion).ofType(recurso as never) as Record<
    string,
    unknown
  >;
}
