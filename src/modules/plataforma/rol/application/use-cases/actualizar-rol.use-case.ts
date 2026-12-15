import { Inject, Injectable } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';
import {
  UNIDAD_DE_TRABAJO,
  UnidadDeTrabajoPort,
} from 'src/common/transaccion/unidad-de-trabajo.port';
import {
  ActorAuditoria,
  AUDITORIA,
  AuditoriaFacadePort,
  cambio,
} from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

import { RolNoEncontradoError } from '../../domain/errors/rol.errors';
import {
  ROL_REPOSITORY,
  RolRepositoryPort,
} from '../../domain/ports/rol-repository.port';

export type ActualizarRolInput = {
  actor: ActorAuditoria;
  rolId: number;
  nombre?: string;
  descripcion?: string | null;
};

export type ActualizarRolResult = { camposCambiados: string[] };

@Injectable()
export class ActualizarRolUseCase {
  constructor(
    @Inject(ROL_REPOSITORY) private readonly roles: RolRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: ActualizarRolInput): Promise<ActualizarRolResult> {
    return this.unidad.ejecutar(async () => {
      const rol = await this.roles.findById(input.rolId);
      if (!rol) throw new RolNoEncontradoError();

      const antes = rol.toPrimitives();
      const camposCambiados = rol.actualizar(input, this.reloj.ahora());
      if (camposCambiados.length === 0) return { camposCambiados };

      await this.roles.update(rol, antes.actualizadoEn);

      const despues = rol.toPrimitives();
      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'ROL_EDITADO',
        entidad: 'Rol',
        entidadId: input.rolId,
        cambios: [
          ...cambio('nombre', antes.nombre, despues.nombre),
          ...cambio('descripcion', antes.descripcion, despues.descripcion),
        ],
      });

      return { camposCambiados };
    });
  }
}
