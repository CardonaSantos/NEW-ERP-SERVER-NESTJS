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

import {
  SucursalMunicipioInvalidoError,
  SucursalNoEncontradaError,
} from '../../domain/errors/sucursal.errors';
import {
  SUCURSAL_REPOSITORY,
  SucursalRepositoryPort,
} from '../../domain/ports/sucursal-repository.port';
import { ActualizarSucursalProps } from '../../domain/props/sucursal.props';

export type ActualizarSucursalInput = ActualizarSucursalProps & {
  actor: ActorAuditoria;
  sucursalId: number;
};

export type ActualizarSucursalResult = { camposCambiados: string[] };

@Injectable()
export class ActualizarSucursalUseCase {
  constructor(
    @Inject(SUCURSAL_REPOSITORY)
    private readonly sucursales: SucursalRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: ActualizarSucursalInput): Promise<ActualizarSucursalResult> {
    const { actor, sucursalId, ...cambios } = input;

    return this.unidad.ejecutar(async () => {
      const sucursal = await this.sucursales.findById(sucursalId);
      if (!sucursal) throw new SucursalNoEncontradaError();

      const antes = sucursal.toPrimitives();
      const camposCambiados = sucursal.actualizar(cambios, this.reloj.ahora());
      if (camposCambiados.length === 0) return { camposCambiados };

      if (
        (camposCambiados.includes('departamentoId') ||
          camposCambiados.includes('municipioId')) &&
        !(await this.sucursales.municipioEnDepartamento(
          sucursal.departamentoId,
          sucursal.municipioId,
        ))
      ) {
        throw new SucursalMunicipioInvalidoError();
      }

      await this.sucursales.update(sucursal, antes.actualizadoEn);

      const despues = sucursal.toPrimitives();
      await this.auditoria.registrar({
        actor,
        accion: 'SUCURSAL_EDITADA',
        entidad: 'Sucursal',
        entidadId: sucursalId,
        sucursalId,
        cambios: camposCambiados.flatMap((campo) =>
          cambio(
            campo,
            antes[campo as keyof typeof antes],
            despues[campo as keyof typeof despues],
          ),
        ),
      });

      return { camposCambiados };
    });
  }
}
