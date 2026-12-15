/** Palabras de un texto de búsqueda: sin espacios sobrantes ni vacías. */
export function terminosDeBusqueda(
  search: string | null | undefined,
): string[] {
  return (search ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 8);
}

/** Un texto de solo dígitos también busca el registro con ese id (entero de 32 bits). */
export function idExacto(termino: string): { id: number }[] {
  return /^\d{1,10}$/.test(termino) && Number(termino) <= 2_147_483_647
    ? [{ id: Number(termino) }]
    : [];
}

/** Filtro `contains` sin distinguir mayúsculas. */
export const contiene = (texto: string) => ({
  contains: texto,
  mode: 'insensitive' as const,
});

/** Un elemento de un select: llave y etiqueta, más lo que el recurso agregue. */
export type OpcionBase = { id: number; nombre: string };

export const LIMITE_OPCIONES = 50;
