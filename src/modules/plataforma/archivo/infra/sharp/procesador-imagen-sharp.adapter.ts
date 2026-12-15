import { Injectable } from '@nestjs/common';
import sharp from 'sharp';

import { ArchivoInvalidoError } from '../../domain/errors/archivo.errors';
import {
  ImagenReducida,
  ProcesadorImagenPort,
} from '../../domain/ports/procesador-imagen.port';

/** Imágenes con sharp: las medidas y las versiones reducidas en WEBP. */
@Injectable()
export class ProcesadorImagenSharpAdapter implements ProcesadorImagenPort {
  async inspeccionar(cuerpo: Buffer): Promise<{ ancho: number; alto: number }> {
    try {
      // `rotate()` sin argumentos aplica la orientación EXIF antes de medir.
      const { info } = await sharp(cuerpo)
        .rotate()
        .toBuffer({ resolveWithObject: true });
      return { ancho: info.width, alto: info.height };
    } catch {
      throw new ArchivoInvalidoError(
        'La imagen está dañada o no se puede leer.',
      );
    }
  }

  async reducir(cuerpo: Buffer, ancho: number): Promise<ImagenReducida> {
    const { data, info } = await sharp(cuerpo)
      .rotate()
      .resize({ width: ancho, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer({ resolveWithObject: true });
    return {
      cuerpo: data,
      ancho: info.width,
      alto: info.height,
      mime: 'image/webp',
      extension: 'webp',
    };
  }
}
