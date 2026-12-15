/**
 * Normalización de texto de las entidades (TypeScript puro). Cada entidad pasa
 * su propia fábrica de error para que el mensaje y el código sean los suyos.
 */
export type FabricaError = (mensaje: string) => Error;

/** Recorta y colapsa espacios internos. */
export const espacios = (valor: string): string =>
  valor.trim().replace(/\s+/g, ' ');

export function textoRequerido(
  valor: string,
  campo: string,
  max: number,
  error: FabricaError,
): string {
  const limpio = espacios(valor);
  if (!limpio) throw error(`${campo} es obligatorio.`);
  if (limpio.length > max) {
    throw error(`${campo} admite hasta ${max} caracteres.`);
  }
  return limpio;
}

/** Vacío o nulo queda en null. */
export function textoOpcional(
  valor: string | null | undefined,
  campo: string,
  max: number,
  error: FabricaError,
): string | null {
  if (valor === null || valor === undefined) return null;
  const limpio = espacios(valor);
  if (limpio.length > max) {
    throw error(`${campo} admite hasta ${max} caracteres.`);
  }
  return limpio || null;
}

/** Texto libre de varias líneas: recorta los extremos pero respeta los saltos. */
export function textoLargoOpcional(
  valor: string | null | undefined,
  campo: string,
  max: number,
  error: FabricaError,
): string | null {
  if (valor === null || valor === undefined) return null;
  const limpio = valor.trim();
  if (limpio.length > max) {
    throw error(`${campo} admite hasta ${max} caracteres.`);
  }
  return limpio || null;
}

/** Código en mayúsculas que debe cumplir el patrón. */
export function codigoEnMayusculas(
  valor: string,
  patron: RegExp,
  mensaje: string,
  error: FabricaError,
): string {
  const limpio = valor.trim().toUpperCase();
  if (!patron.test(limpio)) throw error(mensaje);
  return limpio;
}

/** Entero con rango (inclusive). */
export function enteroEnRango(
  valor: number,
  campo: string,
  min: number,
  max: number,
  error: FabricaError,
): number {
  if (!Number.isInteger(valor) || valor < min || valor > max) {
    throw error(`${campo} debe ser un entero entre ${min} y ${max}.`);
  }
  return valor;
}

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Correo en minúsculas; vacío o nulo queda en null. */
export function correoOpcional(
  valor: string | null | undefined,
  campo: string,
  error: FabricaError,
): string | null {
  if (valor === null || valor === undefined) return null;
  const limpio = valor.trim().toLowerCase();
  if (!limpio) return null;
  if (limpio.length > 120 || !CORREO.test(limpio)) {
    throw error(`${campo} no es un correo válido.`);
  }
  return limpio;
}

export function enteroOpcional(
  valor: number | null | undefined,
  campo: string,
  min: number,
  max: number,
  error: FabricaError,
): number | null {
  if (valor === null || valor === undefined) return null;
  return enteroEnRango(valor, campo, min, max, error);
}

/** Id de otra tabla: entero positivo o null. */
export function idOpcional(
  valor: number | null | undefined,
  campo: string,
  error: FabricaError,
): number | null {
  if (valor === null || valor === undefined) return null;
  return enteroEnRango(valor, campo, 1, 2_147_483_647, error);
}

/** El valor debe ser uno de los del enum. */
export function enumValido<E extends string>(
  valor: E,
  valores: Record<string, E>,
  campo: string,
  error: FabricaError,
): E {
  if (!Object.values(valores).includes(valor)) {
    throw error(`${campo} no es válido.`);
  }
  return valor;
}

/** Texto para URL: minúsculas, sin tildes, palabras unidas por guiones. */
export function slugificar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugValido(
  valor: string,
  campo: string,
  error: FabricaError,
): string {
  const limpio = valor.trim();
  if (!SLUG.test(limpio) || limpio.length > 120) {
    throw error(
      `${campo} admite minúsculas, números y guiones (hasta 120 caracteres).`,
    );
  }
  return limpio;
}

export function slugOpcional(
  valor: string | null | undefined,
  campo: string,
  error: FabricaError,
): string | null {
  if (valor === null || valor === undefined || !valor.trim()) return null;
  return slugValido(valor, campo, error);
}

const NIT = /^[0-9]{1,15}[0-9K]$/;

/** NIT sin guiones ni espacios y en mayúsculas; vacío o nulo queda en null. */
export function nitOpcional(
  valor: string | null | undefined,
  campo: string,
  error: FabricaError,
): string | null {
  if (valor === null || valor === undefined) return null;
  const limpio = valor.replace(/[-\s]/g, '').toUpperCase();
  if (!limpio) return null;
  if (!NIT.test(limpio)) {
    throw error(`${campo} no es válido (dígitos y un verificador, o K).`);
  }
  return limpio;
}

/** Id de otra tabla, obligatorio. */
export function idRequerido(
  valor: number,
  campo: string,
  error: FabricaError,
): number {
  return enteroEnRango(valor, campo, 1, 2_147_483_647, error);
}

/** Número con rango (inclusive); null si no viene. */
export function decimalOpcional(
  valor: number | null | undefined,
  campo: string,
  min: number,
  max: number,
  error: FabricaError,
): number | null {
  if (valor === null || valor === undefined) return null;
  if (typeof valor !== 'number' || !Number.isFinite(valor)) {
    throw error(`${campo} debe ser un número.`);
  }
  if (valor < min || valor > max) {
    throw error(`${campo} debe estar entre ${min} y ${max}.`);
  }
  return valor;
}

const COLOR = /^#[0-9A-Fa-f]{6}$/;

/** Color #RRGGBB; vacío o nulo queda en null. */
export function colorOpcional(
  valor: string | null | undefined,
  campo: string,
  error: FabricaError,
): string | null {
  if (valor === null || valor === undefined) return null;
  const limpio = valor.trim();
  if (!limpio) return null;
  if (!COLOR.test(limpio))
    throw error(`${campo} debe tener el formato #RRGGBB.`);
  return limpio;
}
