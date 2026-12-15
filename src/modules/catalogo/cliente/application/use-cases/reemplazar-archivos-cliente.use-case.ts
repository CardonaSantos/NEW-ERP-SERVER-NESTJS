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
import { ClienteArchivoInvalidoError } from '../../domain/errors/cliente-archivo.errors';
import { ClienteNoEncontradoError } from '../../domain/errors/cliente.errors';
import { normalizarClienteArchivos } from '../../domain/policies/cliente-archivo.policy';
import {
  CLIENTE_ARCHIVO_REPOSITORY,
  ClienteArchivoRepositoryPort,
} from '../../domain/ports/cliente-archivo-repository.port';

export type ReemplazarClienteArchivosInput = {
  actor: ActorAuditoria;
  clienteId: number;
  items: {
    archivoId: string;
    tipo?: TipoAdjunto;
    descripcion?: string | null;
  }[];
};

/** Deja los adjuntos exactamente como se envían; los que se quitan se eliminan del almacenamiento. */
@Injectable()
export class ReemplazarClienteArchivosUseCase {
  constructor(
    @Inject(CLIENTE_ARCHIVO_REPOSITORY)
    private readonly repositorio: ClienteArchivoRepositoryPort,
    @Inject(ARCHIVO) private readonly archivos: ArchivoFacadePort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
  ) {}

  async execute(input: ReemplazarClienteArchivosInput): Promise<void> {
    const items = normalizarClienteArchivos(input.items);

    const quitados = await this.unidad.ejecutar(async () => {
      if (!(await this.repositorio.existePadre(input.clienteId))) {
        throw new ClienteNoEncontradoError();
      }
      const ids = items.map((i) => i.archivoId);
      if (!(await this.archivos.estanDisponibles(ids))) {
        throw new ClienteArchivoInvalidoError('Uno de los archivos no existe.');
      }
      const antes = await this.repositorio.archivoIds(input.clienteId);
      await this.repositorio.reemplazar(input.clienteId, items);

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'CLIENTE_ARCHIVOS_CAMBIADOS',
        entidad: 'Cliente',
        entidadId: input.clienteId,
      });
      return antes.filter((id) => !ids.includes(id));
    });

    for (const id of quitados) {
      await this.archivos.eliminarSiHuerfano(id, input.actor);
    }
  }
}
