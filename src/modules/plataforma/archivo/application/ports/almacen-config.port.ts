export const ALMACEN_CONFIG = Symbol('ALMACEN_CONFIG');

/** Dónde se guardan los archivos; null en `bucket` si el almacenamiento no está configurado. */
export type AlmacenConfig = {
  bucket: string;
  /** Base pública del CDN, sin barra final. */
  cdnBase: string;
  configurado: boolean;
};
