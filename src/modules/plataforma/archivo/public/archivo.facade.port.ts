import type { ActorAuditoria } from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

export const ARCHIVO = Symbol('ARCHIVO');

/** Un archivo listo para la UI: direcciones ya resueltas. */
export type ArchivoDescrito = {
  id: string;
  nombreOriginal: string;
  mimeType: string;
  tamanoBytes: number;
  esImagen: boolean;
  ancho: number | null;
  alto: number | null;
  publico: boolean;
  /** Pública (CDN) o firmada y temporal, según el archivo. */
  url: string;
  /** Versión reducida de una imagen; null si no hay. */
  miniaturaUrl: string | null;
  creadoEn: Date;
};

export interface ArchivoFacadePort {
  /** true si todos los ids existen y no están eliminados. Sin ids, true. */
  estanDisponibles(ids: string[]): Promise<boolean>;

  /** Los archivos que existan, con sus direcciones. Los ids que no existen no vienen. */
  describir(ids: string[]): Promise<ArchivoDescrito[]>;

  /**
   * Elimina el archivo (y sus versiones del almacenamiento) si nada lo usa.
   * Si aún lo usa algo, no hace nada. Se llama después de quitar el vínculo.
   */
  eliminarSiHuerfano(id: string, actor: ActorAuditoria): Promise<void>;
}
