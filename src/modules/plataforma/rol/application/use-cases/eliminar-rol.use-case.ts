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

import { RolNoEncontradoError } from '../../domain/errors/rol.errors';
import {
  ROL_REPOSITORY,
  RolRepositoryPort,
} from '../../domain/ports/rol-repository.port';

export type EliminarRolInput = { actor: ActorAuditoria; rolId: number };

export type EliminarRolResult = { rolId: number; eliminado: true };

/** Solo roles sin usuarios y que no son de sistema. */
@Injectable()
export class EliminarRolUseCase {
  constructor(
    @Inject(ROL_REPOSITORY) private readonly roles: RolRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
  ) {}

  execute(input: EliminarRolInput): Promise<EliminarRolResult> {
    return this.unidad.ejecutar(async () => {
      const rol = await this.roles.findById(input.rolId);
      if (!rol) throw new RolNoEncontradoError();

      rol.asegurarEliminable(await this.roles.tieneAsignaciones(input.rolId));
      await this.roles.delete(input.rolId);

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'ROL_ELIMINADO',
        entidad: 'Rol',
        entidadId: input.rolId,
        cambios: [{ campo: 'nombre', anterior: rol.nombre, nuevo: null }],
      });

      return { rolId: input.rolId, eliminado: true };
    });
  }
}
