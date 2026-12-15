import { randomUUID, createHash } from 'node:crypto';

import { Inject, Injectable, Logger } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';
import {
  UNIDAD_DE_TRABAJO,
  UnidadDeTrabajoPort,
} from 'src/common/transaccion/unidad-de-trabajo.port';

import { ArchivoEntity } from '../../domain/entities/archivo.entity';
import { ContextoArchivo } from '../../domain/enums/contexto-archivo.enum';
import { ArchivoInvalidoError } from '../../domain/errors/archivo.errors';
import {
  ALMACEN_ARCHIVOS,
  AlmacenArchivosPort,
} from '../../domain/ports/almacen-archivos.port';
import {
  ARCHIVO_REPOSITORY,
  ArchivoRepositoryPort,
} from '../../domain/ports/archivo-repository.port';
import {
  PROCESADOR_IMAGEN,
  ProcesadorImagenPort,
} from '../../domain/ports/procesador-imagen.port';
import {
  ANCHOS_VARIANTE,
  claveDeVariante,
  construirClave,
  reglaDeContexto,
} from '../../domain/policies/contexto-archivo.policy';
import {
  detectarTipoArchivo,
  validarTamano,
} from '../../domain/policies/tipo-archivo.policy';
import { VarianteArchivoProps } from '../../domain/props/archivo.props';
import { ALMACEN_CONFIG, AlmacenConfig } from '../ports/almacen-config.port';

export type SubirArchivosInput = {
  usuarioId: number;
  contexto: ContextoArchivo;
  archivos: { nombreOriginal: string; contenido: Buffer }[];
};

export type SubirArchivosResult = { archivoIds: string[] };

/**
 * Sube un archivo: valida su tipo real, guarda el original y, si es imagen,
 * sus versiones reducidas; después registra la fila. Si el registro falla,
 * quita lo ya subido.
 */
@Injectable()
export class SubirArchivoUseCase {
  private readonly logger = new Logger(SubirArchivoUseCase.name);

  constructor(
    @Inject(ARCHIVO_REPOSITORY)
    private readonly repositorio: ArchivoRepositoryPort,
    @Inject(ALMACEN_ARCHIVOS) private readonly almacen: AlmacenArchivosPort,
    @Inject(PROCESADOR_IMAGEN) private readonly imagenes: ProcesadorImagenPort,
    @Inject(ALMACEN_CONFIG) private readonly config: AlmacenConfig,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  async execute(input: SubirArchivosInput): Promise<SubirArchivosResult> {
    if (input.archivos.length === 0) {
      throw new ArchivoInvalidoError('Adjunta al menos un archivo.');
    }
    const archivoIds: string[] = [];
    for (const archivo of input.archivos) {
      archivoIds.push(
        await this.subirUno({
          ...archivo,
          usuarioId: input.usuarioId,
          contexto: input.contexto,
        }),
      );
    }
    return { archivoIds };
  }

  private async subirUno(input: {
    usuarioId: number;
    contexto: ContextoArchivo;
    nombreOriginal: string;
    contenido: Buffer;
  }): Promise<string> {
    validarTamano(input.contenido.byteLength);
    const tipo = detectarTipoArchivo(input.contenido);
    const regla = reglaDeContexto(input.contexto);
    if (regla.soloImagen && !tipo.esImagen) {
      throw new ArchivoInvalidoError(
        'Este archivo debe ser una imagen JPG, PNG o WEBP.',
      );
    }

    const ahora = this.reloj.ahora();
    const id = randomUUID();
    const clave = construirClave({
      contexto: input.contexto,
      fecha: ahora,
      id,
      extension: tipo.extension,
    });

    let ancho: number | null = null;
    let alto: number | null = null;
    const reducidas: { props: VarianteArchivoProps; cuerpo: Buffer }[] = [];

    if (tipo.esImagen) {
      const medidas = await this.imagenes.inspeccionar(input.contenido);
      ancho = medidas.ancho;
      alto = medidas.alto;
      for (const objetivo of ANCHOS_VARIANTE) {
        if (medidas.ancho <= objetivo) continue;
        const r = await this.imagenes.reducir(input.contenido, objetivo);
        reducidas.push({
          cuerpo: r.cuerpo,
          props: {
            ancho: r.ancho,
            alto: r.alto,
            clave: claveDeVariante(clave, objetivo, r.extension),
            mimeType: r.mime,
            tamanoBytes: r.cuerpo.byteLength,
          },
        });
      }
    }

    const entidad = ArchivoEntity.create(
      {
        id,
        clave,
        bucket: this.config.bucket,
        nombreOriginal: input.nombreOriginal,
        mimeType: tipo.mime,
        tamanoBytes: input.contenido.byteLength,
        sha256: createHash('sha256').update(input.contenido).digest('hex'),
        ancho,
        alto,
        subidoPorId: input.usuarioId,
      },
      ahora,
    );

    await this.almacen.guardar({
      clave,
      cuerpo: input.contenido,
      mime: tipo.mime,
      publico: regla.publico,
    });
    const subidas = [clave];
    try {
      for (const r of reducidas) {
        await this.almacen.guardar({
          clave: r.props.clave,
          cuerpo: r.cuerpo,
          mime: r.props.mimeType,
          publico: regla.publico,
        });
        subidas.push(r.props.clave);
      }
      await this.unidad.ejecutar(() =>
        this.repositorio.create(
          entidad,
          reducidas.map((r) => r.props),
        ),
      );
    } catch (error) {
      // Lo subido sin fila no lo vería nadie: se retira.
      await this.almacen.borrar(subidas).catch((e: unknown) => {
        this.logger.error(`No se pudo retirar lo subido: ${String(e)}`);
      });
      throw error;
    }

    return id;
  }
}
