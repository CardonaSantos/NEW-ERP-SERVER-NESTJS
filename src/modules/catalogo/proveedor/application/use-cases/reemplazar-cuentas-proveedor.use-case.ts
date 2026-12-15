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

import { ProveedorCuentaEntity } from '../../domain/entities/proveedor-cuenta.entity';
import { ProveedorNoEncontradoError } from '../../domain/errors/proveedor.errors';
import { validarProveedorCuentaColeccion } from '../../domain/policies/proveedor-cuenta-coleccion.policy';
import {
  PROVEEDOR_CUENTA_REPOSITORY,
  ProveedorCuentaRepositoryPort,
} from '../../domain/ports/proveedor-cuenta-repository.port';
import { ProveedorCuentaInput } from '../../domain/props/proveedor-cuenta.props';

export type ReemplazarCuentasProveedorInput = {
  actor: ActorAuditoria;
  proveedorId: number;
  items: ProveedorCuentaInput[];
};

/** Guarda la lista completa de cuentas de el proveedor en una sola operación. */
@Injectable()
export class ReemplazarCuentasProveedorUseCase {
  constructor(
    @Inject(PROVEEDOR_CUENTA_REPOSITORY)
    private readonly repositorio: ProveedorCuentaRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
  ) {}

  execute(input: ReemplazarCuentasProveedorInput): Promise<void> {
    const items = input.items.map((i) => ProveedorCuentaEntity.create(i));
    validarProveedorCuentaColeccion(items);

    return this.unidad.ejecutar(async () => {
      if (!(await this.repositorio.existePadre(input.proveedorId))) {
        throw new ProveedorNoEncontradoError();
      }

      await this.repositorio.sincronizar(input.proveedorId, items);

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'PROVEEDOR_C_U_E_N_T_A_S_REEMPLAZADAS',
        entidad: 'Proveedor',
        entidadId: input.proveedorId,
      });
    });
  }
}
