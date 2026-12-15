import { TipoAdjunto } from '../enums/tipo-adjunto.enum';
import { ProveedorArchivoInvalidoError } from '../errors/proveedor-archivo.errors';

export const MAX_ARCHIVOS_PROVEEDOR = 30;

export type ProveedorArchivoItem = {
  archivoId: string;
  tipo: TipoAdjunto;
  descripcion: string | null;
};

/** Deja la lista de adjuntos lista para guardar: sin repetidos y con la descripción limpia. */
export function normalizarProveedorArchivos(
  items: {
    archivoId: string;
    tipo?: TipoAdjunto;
    descripcion?: string | null;
  }[],
): ProveedorArchivoItem[] {
  if (items.length > MAX_ARCHIVOS_PROVEEDOR) {
    throw new ProveedorArchivoInvalidoError(
      `Los archivos: máximo ${MAX_ARCHIVOS_PROVEEDOR}.`,
    );
  }
  const vistos = new Set<string>();
  return items.map((i) => {
    if (vistos.has(i.archivoId)) {
      throw new ProveedorArchivoInvalidoError('Hay archivos repetidos.');
    }
    vistos.add(i.archivoId);
    return {
      archivoId: i.archivoId,
      tipo: i.tipo ?? TipoAdjunto.OTRO,
      descripcion: i.descripcion?.trim()
        ? i.descripcion.trim().slice(0, 200)
        : null,
    };
  });
}
