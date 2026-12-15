import { Prisma } from '@prisma/client';

/**
 * `where` de un módulo activo en `ahora`: los base siempre; el resto si
 * activoDesde <= ahora < activoHasta (o sin fin).
 */
export function moduloActivoEn(ahora: Date): Prisma.ModuloWhereInput {
  return {
    OR: [
      { esBase: true },
      {
        activo: {
          is: {
            activoDesde: { lte: ahora },
            OR: [{ activoHasta: null }, { activoHasta: { gt: ahora } }],
          },
        },
      },
    ],
  };
}
