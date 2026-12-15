import { ArchivoInvalidoError } from '../errors/archivo.errors';

export const MAX_BYTES_ARCHIVO = 10 * 1024 * 1024;

export type TipoArchivo = {
  mime: string;
  extension: string;
  esImagen: boolean;
};

const FIRMA_PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/**
 * El tipo real del archivo sale de su firma (primeros bytes), no del MIME que
 * declara el cliente. Solo JPEG, PNG, WEBP y PDF.
 */
export function detectarTipoArchivo(bytes: Uint8Array): TipoArchivo {
  const ascii = (inicio: number, fin: number) =>
    String.fromCharCode(...bytes.subarray(inicio, fin));

  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return { mime: 'image/jpeg', extension: 'jpg', esImagen: true };
  }
  if (bytes.length >= 8 && FIRMA_PNG.every((v, i) => bytes[i] === v)) {
    return { mime: 'image/png', extension: 'png', esImagen: true };
  }
  if (bytes.length >= 12 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') {
    return { mime: 'image/webp', extension: 'webp', esImagen: true };
  }
  if (bytes.length >= 4 && ascii(0, 4) === '%PDF') {
    return { mime: 'application/pdf', extension: 'pdf', esImagen: false };
  }
  throw new ArchivoInvalidoError(
    'Solo se admiten imágenes JPG, PNG, WEBP o PDF.',
  );
}

/** El archivo no está vacío ni pasa del tope. */
export function validarTamano(bytes: number): void {
  if (bytes <= 0) throw new ArchivoInvalidoError('El archivo está vacío.');
  if (bytes > MAX_BYTES_ARCHIVO) {
    throw new ArchivoInvalidoError('El archivo pesa más de 10 MB.');
  }
}
