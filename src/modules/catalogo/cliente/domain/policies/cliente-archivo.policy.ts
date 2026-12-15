import { TipoAdjunto } from '../enums/tipo-adjunto.enum';
import { ClienteArchivoInvalidoError } from '../errors/cliente-archivo.errors';

export const MAX_ARCHIVOS_CLIENTE = 30;

export type ClienteArchivoItem = {
  archivoId: string;
  tipo: TipoAdjunto;
  descripcion: string | null;
};

/** Deja la lista de adjuntos lista para guardar: sin repetidos y con la descripción limpia. */
export function normalizarClienteArchivos(
  items: {
    archivoId: string;
    tipo?: TipoAdjunto;
    descripcion?: string | null;
  }[],
): ClienteArchivoItem[] {
  if (items.length > MAX_ARCHIVOS_CLIENTE) {
    throw new ClienteArchivoInvalidoError(
      `Los archivos: máximo ${MAX_ARCHIVOS_CLIENTE}.`,
    );
  }
  const vistos = new Set<string>();
  return items.map((i) => {
    if (vistos.has(i.archivoId)) {
      throw new ClienteArchivoInvalidoError('Hay archivos repetidos.');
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
