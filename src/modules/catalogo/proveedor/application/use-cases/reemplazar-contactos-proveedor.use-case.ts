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

import { ProveedorContactoEntity } from '../../domain/entities/proveedor-contacto.entity';
import { ProveedorNoEncontradoError } from '../../domain/errors/proveedor.errors';
import { validarProveedorContactoColeccion } from '../../domain/policies/proveedor-contacto-coleccion.policy';
import {
  PROVEEDOR_CONTACTO_REPOSITORY,
  ProveedorContactoRepositoryPort,
} from '../../domain/ports/proveedor-contacto-repository.port';
import { ProveedorContactoInput } from '../../domain/props/proveedor-contacto.props';

export type ReemplazarContactosProveedorInput = {
  actor: ActorAuditoria;
  proveedorId: number;
  items: ProveedorContactoInput[];
};

/** Guarda la lista completa de contactos de el proveedor en una sola operación. */
@Injectable()
export class ReemplazarContactosProveedorUseCase {
  constructor(
    @Inject(PROVEEDOR_CONTACTO_REPOSITORY)
    private readonly repositorio: ProveedorContactoRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
  ) {}

  execute(input: ReemplazarContactosProveedorInput): Promise<void> {
    const items = input.items.map((i) => ProveedorContactoEntity.create(i));
    validarProveedorContactoColeccion(items);

    return this.unidad.ejecutar(async () => {
      if (!(await this.repositorio.existePadre(input.proveedorId))) {
        throw new ProveedorNoEncontradoError();
      }

      await this.repositorio.sincronizar(input.proveedorId, items);

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'PROVEEDOR_C_O_N_T_A_C_T_O_S_REEMPLAZADOS',
        entidad: 'Proveedor',
        entidadId: input.proveedorId,
      });
    });
  }
}
