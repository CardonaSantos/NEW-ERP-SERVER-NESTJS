export const ALMACEN_ARCHIVOS = Symbol('ALMACEN_ARCHIVOS');

/** Almacenamiento de objetos (hoy DigitalOcean Spaces vía API S3). */
export interface AlmacenArchivosPort {
  /** EXTERNO si el almacenamiento falla o no está configurado. */
  guardar(input: {
    clave: string;
    cuerpo: Buffer;
    mime: string;
    publico: boolean;
  }): Promise<void>;

  /** No falla si el objeto ya no existe. */
  borrar(claves: string[]): Promise<void>;

  /** Dirección que sirve el CDN; solo para claves públicas. */
  urlPublica(clave: string): string;

  /** Dirección temporal para leer un objeto privado. */
  urlFirmada(clave: string, segundos: number): Promise<string>;
}
