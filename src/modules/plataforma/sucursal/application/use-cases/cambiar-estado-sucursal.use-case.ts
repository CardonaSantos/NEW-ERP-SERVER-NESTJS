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

import {
  LimiteSucursalesAlcanzadoError,
  SucursalNoEncontradaError,
} from '../../domain/errors/sucursal.errors';
import { excedeLimite } from '../../domain/policies/limite-licencia.policy';
import {
  SUCURSAL_REPOSITORY,
  SucursalRepositoryPort,
} from '../../domain/ports/sucursal-repository.port';

export type CambiarEstadoSucursalInput = {
  actor: ActorAuditoria;
  sucursalId: number;
  activa: boolean;
};

export type CambiarEstadoSucursalResult = {
  sucursalId: number;
  activa: boolean;
  cambio: boolean;
};

/**
 * Activa o desactiva una sucursal. Desactivarla corta el acceso a ella en la
 * siguiente petición: la cadena de guards ignora la sucursal activa de la
 * sesión y los permisos de esa asignación (sube versionPermisos).
 */
@Injectable()
export class CambiarEstadoSucursalUseCase {
  constructor(
    @Inject(SUCURSAL_REPOSITORY)
    private readonly sucursales: SucursalRepositoryPort,
    @Inject(EMPRESA) private readonly empresa: EmpresaFacadePort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(
    input: CambiarEstadoSucursalInput,
  ): Promise<CambiarEstadoSucursalResult> {
    return this.unidad.ejecutar(async () => {
      const sucursal = await this.sucursales.findById(input.sucursalId);
      if (!sucursal) throw new SucursalNoEncontradaError();

      const leidaEn = sucursal.actualizadoEn;
      const ahora = this.reloj.ahora();

      if (input.activa) {
        const { limiteSucursales } = await this.empresa.limitesLicencia();
        if (
          !sucursal.toPrimitives().activa &&
          excedeLimite(await this.sucursales.contarActivas(), limiteSucursales)
        ) {
          throw new LimiteSucursalesAlcanzadoError();
        }
      }

      const cambio = input.activa
        ? sucursal.activar(ahora)
        : sucursal.desactivar(ahora);

      if (cambio) {
        await this.sucursales.update(sucursal, leidaEn);
        await this.empresa.incrementarVersionPermisos();
        await this.auditoria.registrar({
          actor: input.actor,
          accion: input.activa ? 'SUCURSAL_ACTIVADA' : 'SUCURSAL_DESACTIVADA',
          entidad: 'Sucursal',
          entidadId: input.sucursalId,
          sucursalId: input.sucursalId,
        });
      }

      return { sucursalId: input.sucursalId, activa: input.activa, cambio };
    });
  }
}
