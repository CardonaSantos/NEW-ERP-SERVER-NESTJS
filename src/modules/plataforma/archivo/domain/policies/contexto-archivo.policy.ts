import { ContextoArchivo } from '../enums/contexto-archivo.enum';

export type ReglaContexto = {
  /** Carpeta dentro de la visibilidad: `publico/<carpeta>/…`. */
  carpeta: string;
  /** Las fotos de tienda y catálogo son públicas; los adjuntos de personas, no. */
  publico: boolean;
  soloImagen: boolean;
};

const REGLAS: Record<ContextoArchivo, ReglaContexto> = {
  [ContextoArchivo.GENERAL]: {
    carpeta: 'general',
    publico: false,
    soloImagen: false,
  },
  [ContextoArchivo.PRODUCTO_IMAGEN]: {
    carpeta: 'productos',
    publico: true,
    soloImagen: true,
  },
  [ContextoArchivo.CATEGORIA_IMAGEN]: {
    carpeta: 'categorias',
    publico: true,
    soloImagen: true,
  },
  [ContextoArchivo.CLIENTE_ADJUNTO]: {
    carpeta: 'clientes',
    publico: false,
    soloImagen: false,
  },
  [ContextoArchivo.PROVEEDOR_ADJUNTO]: {
    carpeta: 'proveedores',
    publico: false,
    soloImagen: false,
  },
};

export const reglaDeContexto = (c: ContextoArchivo): ReglaContexto => REGLAS[c];

const PUBLICO = 'publico/';
const PRIVADO = 'privado/';

/** `publico|privado/<carpeta>/YYYY/MM/DD/<id>.<ext>` (la fecha es UTC). */
export function construirClave(p: {
  contexto: ContextoArchivo;
  fecha: Date;
  id: string;
  extension: string;
}): string {
  const r = REGLAS[p.contexto];
  const yyyy = p.fecha.getUTCFullYear();
  const mm = String(p.fecha.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(p.fecha.getUTCDate()).padStart(2, '0');
  return `${r.publico ? PUBLICO : PRIVADO}${r.carpeta}/${yyyy}/${mm}/${dd}/${p.id}.${p.extension}`;
}

/** Clave de una versión reducida: la del original más el ancho. */
export function claveDeVariante(
  clave: string,
  ancho: number,
  extension: string,
): string {
  return `${clave.replace(/\.[^./]+$/, '')}-w${ancho}.${extension}`;
}

export const esClavePublica = (clave: string): boolean =>
  clave.startsWith(PUBLICO);

/** Anchos con que se reducen las imágenes (miniatura de listas y vista media). */
export const ANCHOS_VARIANTE = [320, 1024] as const;
export const ANCHO_MINIATURA = 320;
