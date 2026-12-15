import type { ArchivoDescrito } from 'src/modules/plataforma/archivo/public/archivo.facade.port';

/** Un archivo tal como lo muestra la UI: direcciones ya resueltas. */
export type ArchivoVista = {
  id: string;
  nombreOriginal: string;
  mimeType: string;
  tamanoBytes: number;
  esImagen: boolean;
  /** Pública (CDN) o firmada y temporal, según el archivo. */
  url: string;
  miniaturaUrl: string | null;
};

export const aArchivoVista = (d: ArchivoDescrito): ArchivoVista => ({
  id: d.id,
  nombreOriginal: d.nombreOriginal,
  mimeType: d.mimeType,
  tamanoBytes: d.tamanoBytes,
  esImagen: d.esImagen,
  url: d.url,
  miniaturaUrl: d.miniaturaUrl,
});

/** Indexa por id los archivos descritos, para enriquecer filas. */
export const porId = (
  descritos: ArchivoDescrito[],
): Map<string, ArchivoVista> =>
  new Map(descritos.map((d) => [d.id, aArchivoVista(d)]));
