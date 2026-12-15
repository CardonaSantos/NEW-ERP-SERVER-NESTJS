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
