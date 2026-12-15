export const PROCESADOR_IMAGEN = Symbol('PROCESADOR_IMAGEN');

export type ImagenReducida = {
  cuerpo: Buffer;
  ancho: number;
  alto: number;
  mime: string;
  extension: string;
};

export interface ProcesadorImagenPort {
  /** INVALIDO si los bytes no son una imagen legible. */
  inspeccionar(cuerpo: Buffer): Promise<{ ancho: number; alto: number }>;

  /** Reduce al ancho indicado (sin agrandar) y devuelve WEBP, con la orientación aplicada. */
  reducir(cuerpo: Buffer, ancho: number): Promise<ImagenReducida>;
}
