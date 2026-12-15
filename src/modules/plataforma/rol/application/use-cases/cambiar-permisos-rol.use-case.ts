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
import {
  EMPRESA,
  EmpresaFacadePort,
} from 'src/modules/plataforma/empresa/public/empresa.facade.port';

import { RolNoEncontradoError } from '../../domain/errors/rol.errors';
import {
  ROL_REPOSITORY,
  RolRepositoryPort,
} from '../../domain/ports/rol-repository.port';
import { PermisosAsignablesService } from '../services/permisos-asignables.service';

export type CambiarPermisosRolInput = {
  actor: ActorAuditoria;
  rolId: number;
  /** El conjunto completo de permisos que queda en el rol. */
  permisos: string[];
};

export type CambiarPermisosRolResult = {
  agregados: string[];
  quitados: string[];
};

/** Vale para todos los usuarios del rol en la siguiente petición. */
@Injectable()
export class CambiarPermisosRolUseCase {
  constructor(
    @Inject(ROL_REPOSITORY) private readonly roles: RolRepositoryPort,
    private readonly permisosAsignables: PermisosAsignablesService,
    @Inject(EMPRESA) private readonly empresa: EmpresaFacadePort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: CambiarPermisosRolInput): Promise<CambiarPermisosRolResult> {
    return this.unidad.ejecutar(async () => {
      const rol = await this.roles.findById(input.rolId);
      if (!rol) throw new RolNoEncontradoError();

      const ahora = this.reloj.ahora();
      const leidoEn = rol.actualizadoEn;
      const resultado = rol.cambiarPermisos(
        input.permisos,
        await this.roles.permisosBase(),
        ahora,
      );
      if (resultado.agregados.length === 0 && resultado.quitados.length === 0) {
        return resultado;
      }

      // Solo se valida lo nuevo: un permiso que ya tenía y cuyo módulo se
      // desactivó puede quedarse (vuelve a valer si se reactiva).
      await this.permisosAsignables.asegurar(resultado.agregados, ahora);

      await this.roles.update(rol, leidoEn);
      await this.empresa.incrementarVersionPermisos();

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'ROL_PERMISOS_CAMBIADOS',
        entidad: 'Rol',
        entidadId: input.rolId,
        cambios: [
          ...resultado.agregados.map((p) => ({
            campo: 'permisos',
            anterior: null,
            nuevo: p,
          })),
          ...resultado.quitados.map((p) => ({
            campo: 'permisos',
            anterior: p,
            nuevo: null,
          })),
        ],
      });

      return resultado;
    });
  }
}
