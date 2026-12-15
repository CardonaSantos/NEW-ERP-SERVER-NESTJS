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
} from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

import { RolEntity } from '../../domain/entities/rol.entity';
import {
  ROL_REPOSITORY,
  RolRepositoryPort,
} from '../../domain/ports/rol-repository.port';
import { PermisosAsignablesService } from '../services/permisos-asignables.service';

export type CrearRolInput = {
  actor: ActorAuditoria;
  nombre: string;
  descripcion?: string | null;
  permisos: string[];
};

export type CrearRolResult = { rolId: number };

@Injectable()
export class CrearRolUseCase {
  constructor(
    @Inject(ROL_REPOSITORY) private readonly roles: RolRepositoryPort,
    private readonly permisosAsignables: PermisosAsignablesService,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: CrearRolInput): Promise<CrearRolResult> {
    return this.unidad.ejecutar(async () => {
      const ahora = this.reloj.ahora();
      const rol = RolEntity.create(input, ahora);
      await this.permisosAsignables.asegurar(rol.permisos, ahora);

      const creado = await this.roles.create(rol);

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'ROL_CREADO',
        entidad: 'Rol',
        entidadId: creado.id!,
        cambios: [
          { campo: 'nombre', anterior: null, nuevo: creado.nombre },
          ...creado.permisos.map((p) => ({
            campo: 'permisos',
            anterior: null,
            nuevo: p,
          })),
        ],
      });

      return { rolId: creado.id! };
    });
  }
}
