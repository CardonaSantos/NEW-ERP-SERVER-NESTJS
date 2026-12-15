import { Inject, Injectable } from '@nestjs/common';

import {
  UNIDAD_DE_TRABAJO,
  UnidadDeTrabajoPort,
} from 'src/common/transaccion/unidad-de-trabajo.port';
import {
  ARCHIVO,
  ArchivoFacadePort,
} from 'src/modules/plataforma/archivo/public/archivo.facade.port';
import {
  ActorAuditoria,
  AUDITORIA,
  AuditoriaFacadePort,
} from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

import { TipoAdjunto } from '../../domain/enums/tipo-adjunto.enum';
import { ProveedorArchivoInvalidoError } from '../../domain/errors/proveedor-archivo.errors';
import { ProveedorNoEncontradoError } from '../../domain/errors/proveedor.errors';
import { normalizarProveedorArchivos } from '../../domain/policies/proveedor-archivo.policy';
import {
  PROVEEDOR_ARCHIVO_REPOSITORY,
  ProveedorArchivoRepositoryPort,
} from '../../domain/ports/proveedor-archivo-repository.port';

export type ReemplazarProveedorArchivosInput = {
  actor: ActorAuditoria;
  proveedorId: number;
  items: {
    archivoId: string;
    tipo?: TipoAdjunto;
    descripcion?: string | null;
  }[];
};

/** Deja los adjuntos exactamente como se envían; los que se quitan se eliminan del almacenamiento. */
@Injectable()
export class ReemplazarProveedorArchivosUseCase {
  constructor(
    @Inject(PROVEEDOR_ARCHIVO_REPOSITORY)
    private readonly repositorio: ProveedorArchivoRepositoryPort,
    @Inject(ARCHIVO) private readonly archivos: ArchivoFacadePort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
  ) {}

  async execute(input: ReemplazarProveedorArchivosInput): Promise<void> {
    const items = normalizarProveedorArchivos(input.items);

    const quitados = await this.unidad.ejecutar(async () => {
      if (!(await this.repositorio.existePadre(input.proveedorId))) {
        throw new ProveedorNoEncontradoError();
      }
      const ids = items.map((i) => i.archivoId);
      if (!(await this.archivos.estanDisponibles(ids))) {
        throw new ProveedorArchivoInvalidoError(
          'Uno de los archivos no existe.',
        );
      }
      const antes = await this.repositorio.archivoIds(input.proveedorId);
      await this.repositorio.reemplazar(input.proveedorId, items);

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'PROVEEDOR_ARCHIVOS_CAMBIADOS',
        entidad: 'Proveedor',
        entidadId: input.proveedorId,
      });
      return antes.filter((id) => !ids.includes(id));
    });

    for (const id of quitados) {
      await this.archivos.eliminarSiHuerfano(id, input.actor);
    }
  }
}
