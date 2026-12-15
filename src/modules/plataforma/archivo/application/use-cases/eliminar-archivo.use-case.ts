import { Inject, Injectable, Logger } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';
import {
  UNIDAD_DE_TRABAJO,
  UnidadDeTrabajoPort,
} from 'src/common/transaccion/unidad-de-trabajo.port';
import {
  ActorAuditoria,
  AUDITORIA,
  AuditoriaFacadePort,
} from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

import { ArchivoEntity } from '../../domain/entities/archivo.entity';
import {
  ArchivoEnUsoError,
  ArchivoNoEncontradoError,
  ArchivoNoEsTuyoError,
} from '../../domain/errors/archivo.errors';
import {
  ALMACEN_ARCHIVOS,
  AlmacenArchivosPort,
} from '../../domain/ports/almacen-archivos.port';
import {
  ARCHIVO_REPOSITORY,
  ArchivoRepositoryPort,
} from '../../domain/ports/archivo-repository.port';

export type EliminarArchivoInput = {
  actor: ActorAuditoria;
  archivoId: string;
  /** true: solo lo elimina quien lo subió (el endpoint de la UI). */
  soloQuienLoSubio: boolean;
  /** true: si algo lo usa, no hace nada en lugar de fallar (limpieza tras quitar un vínculo). */
  ignorarSiEnUso?: boolean;
};

/**
 * Marca el archivo como eliminado y retira sus objetos del almacenamiento.
 * Un archivo que algo usa no se elimina.
 */
@Injectable()
export class EliminarArchivoUseCase {
  private readonly logger = new Logger(EliminarArchivoUseCase.name);

  constructor(
    @Inject(ARCHIVO_REPOSITORY)
    private readonly repositorio: ArchivoRepositoryPort,
    @Inject(ALMACEN_ARCHIVOS) private readonly almacen: AlmacenArchivosPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  async execute(input: EliminarArchivoInput): Promise<void> {
    const claves = await this.unidad.ejecutar(async () => {
      const encontrado = await this.repositorio.findById(input.archivoId);
      if (!encontrado) {
        if (input.ignorarSiEnUso) return null;
        throw new ArchivoNoEncontradoError();
      }
      if (
        input.soloQuienLoSubio &&
        encontrado.subidoPorId !== input.actor.usuarioId
      ) {
        throw new ArchivoNoEsTuyoError();
      }
      if ((await this.repositorio.contarUsos(input.archivoId)) > 0) {
        if (input.ignorarSiEnUso) return null;
        throw new ArchivoEnUsoError();
      }

      const { variantes, ...props } = encontrado;
      const entidad = ArchivoEntity.hydrate(props);
      entidad.marcarEliminado(this.reloj.ahora());
      await this.repositorio.marcarEliminado(entidad);
      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'ARCHIVO_ELIMINADO',
        entidad: 'Archivo',
        entidadId: input.archivoId,
      });
      return [props.clave, ...variantes.map((v) => v.clave)];
    });

    if (!claves) return;
    // Fuera de la transacción: si falla, la fila ya quedó eliminada y un proceso
    // de fondo limpiará el objeto; no se revierte nada por eso.
    await this.almacen.borrar(claves).catch((e: unknown) => {
      this.logger.error(`No se pudo borrar del almacenamiento: ${String(e)}`);
    });
  }
}
