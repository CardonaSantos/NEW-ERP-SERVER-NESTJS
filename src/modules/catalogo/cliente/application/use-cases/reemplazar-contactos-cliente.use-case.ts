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

import { ClienteContactoEntity } from '../../domain/entities/cliente-contacto.entity';
import { ClienteNoEncontradoError } from '../../domain/errors/cliente.errors';
import { validarClienteContactoColeccion } from '../../domain/policies/cliente-contacto-coleccion.policy';
import {
  CLIENTE_CONTACTO_REPOSITORY,
  ClienteContactoRepositoryPort,
} from '../../domain/ports/cliente-contacto-repository.port';
import { ClienteContactoInput } from '../../domain/props/cliente-contacto.props';

export type ReemplazarContactosClienteInput = {
  actor: ActorAuditoria;
  clienteId: number;
  items: ClienteContactoInput[];
};

/** Guarda la lista completa de contactos de el cliente en una sola operación. */
@Injectable()
export class ReemplazarContactosClienteUseCase {
  constructor(
    @Inject(CLIENTE_CONTACTO_REPOSITORY)
    private readonly repositorio: ClienteContactoRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
  ) {}

  execute(input: ReemplazarContactosClienteInput): Promise<void> {
    const items = input.items.map((i) => ClienteContactoEntity.create(i));
    validarClienteContactoColeccion(items);

    return this.unidad.ejecutar(async () => {
      if (!(await this.repositorio.existePadre(input.clienteId))) {
        throw new ClienteNoEncontradoError();
      }

      await this.repositorio.sincronizar(input.clienteId, items);

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'CLIENTE_C_O_N_T_A_C_T_O_S_REEMPLAZADOS',
        entidad: 'Cliente',
        entidadId: input.clienteId,
      });
    });
  }
}
