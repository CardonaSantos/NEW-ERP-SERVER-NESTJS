import { Inject, Injectable } from '@nestjs/common';

import {
  UNIDAD_DE_TRABAJO,
  UnidadDeTrabajoPort,
} from 'src/common/transaccion/unidad-de-trabajo.port';
import {
  ActorAuditoria,
  AUDITORIA,
  AuditoriaFacadePort,
} from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

import { ClienteDocumentoEntity } from '../../domain/entities/cliente-documento.entity';
import { ClienteNoEncontradoError } from '../../domain/errors/cliente.errors';
import { validarClienteDocumentoColeccion } from '../../domain/policies/cliente-documento-coleccion.policy';
import {
  CLIENTE_DOCUMENTO_REPOSITORY,
  ClienteDocumentoRepositoryPort,
} from '../../domain/ports/cliente-documento-repository.port';
import { ClienteDocumentoInput } from '../../domain/props/cliente-documento.props';

export type ReemplazarDocumentosClienteInput = {
  actor: ActorAuditoria;
  clienteId: number;
  items: ClienteDocumentoInput[];
};

/** Guarda la lista completa de documentos de el cliente en una sola operación. */
@Injectable()
export class ReemplazarDocumentosClienteUseCase {
  constructor(
    @Inject(CLIENTE_DOCUMENTO_REPOSITORY)
    private readonly repositorio: ClienteDocumentoRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
  ) {}

  execute(input: ReemplazarDocumentosClienteInput): Promise<void> {
    const items = input.items.map((i) => ClienteDocumentoEntity.create(i));
    validarClienteDocumentoColeccion(items);

    return this.unidad.ejecutar(async () => {
      if (!(await this.repositorio.existePadre(input.clienteId))) {
        throw new ClienteNoEncontradoError();
      }

      await this.repositorio.sincronizar(input.clienteId, items);

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'CLIENTE_D_O_C_U_M_E_N_T_O_S_REEMPLAZADOS',
        entidad: 'Cliente',
        entidadId: input.clienteId,
      });
    });
  }
}
