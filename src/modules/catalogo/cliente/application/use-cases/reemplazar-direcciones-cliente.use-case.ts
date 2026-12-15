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

import { ClienteDireccionEntity } from '../../domain/entities/cliente-direccion.entity';
import { ClienteNoEncontradoError } from '../../domain/errors/cliente.errors';
import { validarClienteDireccionColeccion } from '../../domain/policies/cliente-direccion-coleccion.policy';
import {
  CLIENTE_DIRECCION_REPOSITORY,
  ClienteDireccionRepositoryPort,
} from '../../domain/ports/cliente-direccion-repository.port';
import { ClienteDireccionInput } from '../../domain/props/cliente-direccion.props';

export type ReemplazarDireccionesClienteInput = {
  actor: ActorAuditoria;
  clienteId: number;
  items: ClienteDireccionInput[];
};

/** Guarda la lista completa de direcciones de el cliente en una sola operación. */
@Injectable()
export class ReemplazarDireccionesClienteUseCase {
  constructor(
    @Inject(CLIENTE_DIRECCION_REPOSITORY)
    private readonly repositorio: ClienteDireccionRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
  ) {}

  execute(input: ReemplazarDireccionesClienteInput): Promise<void> {
    const items = input.items.map((i) => ClienteDireccionEntity.create(i));
    validarClienteDireccionColeccion(items);

    return this.unidad.ejecutar(async () => {
      if (!(await this.repositorio.existePadre(input.clienteId))) {
        throw new ClienteNoEncontradoError();
      }

      await this.repositorio.sincronizar(input.clienteId, items);

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'CLIENTE_D_I_R_E_C_C_I_O_N_E_S_REEMPLAZADAS',
        entidad: 'Cliente',
        entidadId: input.clienteId,
      });
    });
  }
}
