import { enteroEnRango } from 'src/common/hexagonal/texto';

import {
  ProductoInvalidoError,
  ProductoMatrizDemasiadoGrandeError,
} from '../errors/producto.errors';

const error = (mensaje: string) => new ProductoInvalidoError(mensaje);

export const MAX_VARIANTES_POR_MATRIZ = 200;

export type UnidadAlterna = { unidadId: number; factor: number };
export type AtributoDelProducto = { atributoId: number; orden: number };
export type Componente = {
  varianteId: number;
  unidadId: number | null;
  cantidad: number;
};
export type ValorDeVariante = { atributoId: number; atributoValorId: number };
export type EjeDeMatriz = { atributoId: number; valorIds: number[] };

/** Lista de ids sin repetir; el orden de entrada se conserva. */
export function normalizarIds(
  ids: number[],
  campo: string,
  maximo: number,
): number[] {
  if (ids.length > maximo) throw error(`${campo}: máximo ${maximo}.`);
  const vistos = new Set<number>();
  for (const id of ids) {
    enteroEnRango(id, campo, 1, 2_147_483_647, error);
    if (vistos.has(id)) throw error(`${campo}: hay ids repetidos.`);
    vistos.add(id);
  }
  return [...vistos];
}

function cantidadPositiva(valor: number, campo: string): number {
  if (typeof valor !== 'number' || !Number.isFinite(valor) || valor <= 0) {
    throw error(`${campo} debe ser mayor que cero.`);
  }
  if (valor > 99_999_999) throw error(`${campo} es demasiado grande.`);
  return Math.round(valor * 10_000) / 10_000;
}

/** Unidades alternas: cada una distinta de la base, sin repetirse, con factor > 0. */
export function normalizarUnidadesAlternas(
  items: UnidadAlterna[],
  unidadBaseId: number,
): UnidadAlterna[] {
  normalizarIds(
    items.map((i) => i.unidadId),
    'Las unidades',
    20,
  );
  return items.map((i) => {
    if (i.unidadId === unidadBaseId) {
      throw error('La unidad alterna no puede ser la unidad base.');
    }
    return {
      unidadId: i.unidadId,
      factor: cantidadPositiva(i.factor, 'El factor'),
    };
  });
}

export function normalizarAtributos(
  items: AtributoDelProducto[],
): AtributoDelProducto[] {
  normalizarIds(
    items.map((i) => i.atributoId),
    'Los atributos',
    10,
  );
  return items.map((i, posicion) => ({
    atributoId: i.atributoId,
    orden: enteroEnRango(i.orden ?? posicion, 'El orden', 0, 9999, error),
  }));
}

/** Componentes de un kit: variantes distintas, cantidades > 0. */
export function normalizarComponentes(
  items: Componente[],
  variantesDelKit: number[],
): Componente[] {
  normalizarIds(
    items.map((i) => i.varianteId),
    'Los componentes',
    50,
  );
  return items.map((i) => {
    if (variantesDelKit.includes(i.varianteId)) {
      throw error('Un kit no puede contenerse a sí mismo.');
    }
    return {
      varianteId: i.varianteId,
      unidadId: i.unidadId ?? null,
      cantidad: cantidadPositiva(i.cantidad, 'La cantidad'),
    };
  });
}

/** Un valor por atributo, y solo de los atributos que el producto usa. */
export function normalizarValoresDeVariante(
  items: ValorDeVariante[],
  atributosDelProducto: number[],
): ValorDeVariante[] {
  normalizarIds(
    items.map((i) => i.atributoId),
    'Los atributos',
    10,
  );
  for (const i of items) {
    if (!atributosDelProducto.includes(i.atributoId)) {
      throw error('El producto no usa uno de los atributos indicados.');
    }
    enteroEnRango(i.atributoValorId, 'El valor', 1, 2_147_483_647, error);
  }
  return items.map((i) => ({ ...i }));
}

/** Producto cartesiano de los valores de cada eje, con un tope de variantes. */
export function combinaciones(ejes: EjeDeMatriz[]): ValorDeVariante[][] {
  normalizarIds(
    ejes.map((e) => e.atributoId),
    'Los atributos',
    10,
  );
  if (ejes.length === 0) throw error('Indica al menos un atributo.');
  let total = 1;
  for (const eje of ejes) {
    normalizarIds(eje.valorIds, 'Los valores', MAX_VARIANTES_POR_MATRIZ);
    if (eje.valorIds.length === 0) {
      throw error('Cada atributo necesita al menos un valor.');
    }
    total *= eje.valorIds.length;
    if (total > MAX_VARIANTES_POR_MATRIZ) {
      throw new ProductoMatrizDemasiadoGrandeError(MAX_VARIANTES_POR_MATRIZ);
    }
  }
  return ejes.reduce<ValorDeVariante[][]>(
    (acc, eje) =>
      acc.flatMap((combo) =>
        eje.valorIds.map((id) => [
          ...combo,
          { atributoId: eje.atributoId, atributoValorId: id },
        ]),
      ),
    [[]],
  );
}

/** Llave estable de una combinación, para detectar las que ya existen. */
export const llaveDeCombinacion = (valores: ValorDeVariante[]): string =>
  [...valores]
    .sort((a, b) => a.atributoId - b.atributoId)
    .map((v) => `${v.atributoId}:${v.atributoValorId}`)
    .join('|');

/** Parte del SKU que sale de un valor: mayúsculas, sin tildes, solo letras y números. */
export function fragmentoDeSku(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '')
    .slice(0, 12);
}

export const MAX_IMAGENES_PRODUCTO = 20;

export type ImagenDeProducto = {
  archivoId: string;
  varianteId: number | null;
  orden: number;
  esPrincipal: boolean;
  altTexto: string | null;
};

/**
 * Deja la galería lista para guardar: el orden es el de la lista, no se
 * repite archivo y hay exactamente una principal (la primera si no se marcó).
 */
export function normalizarImagenes(
  items: {
    archivoId: string;
    varianteId?: number | null;
    esPrincipal?: boolean;
    altTexto?: string | null;
  }[],
): ImagenDeProducto[] {
  if (items.length > MAX_IMAGENES_PRODUCTO) {
    throw error(`Las imágenes: máximo ${MAX_IMAGENES_PRODUCTO}.`);
  }
  const vistos = new Set<string>();
  for (const i of items) {
    if (vistos.has(i.archivoId)) throw error('Hay imágenes repetidas.');
    vistos.add(i.archivoId);
  }
  if (items.filter((i) => i.esPrincipal).length > 1) {
    throw error('Solo una imagen puede ser la principal.');
  }
  const hayPrincipal = items.some((i) => i.esPrincipal);
  return items.map((i, orden) => ({
    archivoId: i.archivoId,
    varianteId: i.varianteId ?? null,
    orden,
    esPrincipal: hayPrincipal ? !!i.esPrincipal : orden === 0,
    altTexto: i.altTexto?.trim() ? i.altTexto.trim().slice(0, 200) : null,
  }));
}
