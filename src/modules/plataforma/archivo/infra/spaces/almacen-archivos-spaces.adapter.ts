import {
  DeleteObjectsCommand,
  PutObjectCommand,
  S3Client,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Inject, Injectable } from '@nestjs/common';

import { AlmacenamientoNoDisponibleError } from '../../domain/errors/archivo.errors';
import { AlmacenArchivosPort } from '../../domain/ports/almacen-archivos.port';
import {
  CREDENCIALES_SPACES,
  CredencialesSpaces,
} from '../../application/ports/credenciales-spaces.port';
import {
  ALMACEN_CONFIG,
  AlmacenConfig,
} from '../../application/ports/almacen-config.port';

/**
 * DigitalOcean Spaces (API S3, estilo path). Nunca registra credenciales ni
 * claves de objetos en el log.
 */
@Injectable()
export class AlmacenArchivosSpacesAdapter implements AlmacenArchivosPort {
  private readonly s3: S3Client;

  constructor(
    @Inject(ALMACEN_CONFIG) private readonly config: AlmacenConfig,
    @Inject(CREDENCIALES_SPACES) credenciales: CredencialesSpaces,
  ) {
    this.s3 = new S3Client({
      region: credenciales.region,
      endpoint: credenciales.endpoint,
      forcePathStyle: true,
      credentials: {
        accessKeyId: credenciales.key,
        secretAccessKey: credenciales.secret,
      },
    });
  }

  async guardar(input: {
    clave: string;
    cuerpo: Buffer;
    mime: string;
    publico: boolean;
  }): Promise<void> {
    try {
      await this.s3.send(
        new PutObjectCommand({
          Bucket: this.config.bucket,
          Key: input.clave,
          Body: input.cuerpo,
          ContentType: input.mime,
          // El contenido nunca cambia bajo la misma clave (lleva un uuid).
          CacheControl: input.publico
            ? 'public, max-age=31536000, immutable'
            : 'private, max-age=0',
          ACL: input.publico ? 'public-read' : 'private',
        }),
      );
    } catch (causa) {
      throw new AlmacenamientoNoDisponibleError(causa);
    }
  }

  async borrar(claves: string[]): Promise<void> {
    if (claves.length === 0) return;
    try {
      await this.s3.send(
        new DeleteObjectsCommand({
          Bucket: this.config.bucket,
          Delete: { Objects: claves.map((Key) => ({ Key })), Quiet: true },
        }),
      );
    } catch (causa) {
      throw new AlmacenamientoNoDisponibleError(causa);
    }
  }

  urlPublica(clave: string): string {
    return `${this.config.cdnBase}/${clave}`;
  }

  async urlFirmada(clave: string, segundos: number): Promise<string> {
    try {
      return await getSignedUrl(
        this.s3,
        new GetObjectCommand({ Bucket: this.config.bucket, Key: clave }),
        { expiresIn: segundos },
      );
    } catch (causa) {
      throw new AlmacenamientoNoDisponibleError(causa);
    }
  }
}
