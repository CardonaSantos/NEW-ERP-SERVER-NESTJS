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

import { ProveedorNoEncontradoError } from '../../domain/errors/proveedor.errors';
import {
  PROVEEDOR_REPOSITORY,
  ProveedorRepositoryPort,
} from '../../domain/ports/proveedor-repository.port';
import { ActualizarProveedorProps } from '../../domain/props/proveedor.props';

export type ActualizarProveedorInput = ActualizarProveedorProps & {
  actor: ActorAuditoria;
  proveedorId: number;
};

export type ActualizarProveedorResult = { camposCambiados: string[] };

@Injectable()
export class ActualizarProveedorUseCase {
  constructor(
    @Inject(PROVEEDOR_REPOSITORY)
    private readonly repositorio: ProveedorRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: ActualizarProveedorInput): Promise<ActualizarProveedorResult> {
    const { actor, proveedorId, ...cambios } = input;

    return this.unidad.ejecutar(async () => {
      const existente = await this.repositorio.findById(proveedorId);
      if (!existente) throw new ProveedorNoEncontradoError();

      const antes = existente.toPrimitives();
      const camposCambiados = existente.actualizar(cambios, this.reloj.ahora());
      if (camposCambiados.length === 0) return { camposCambiados };

      await this.repositorio.update(existente, antes.actualizadoEn);

      const despues = existente.toPrimitives();
      await this.auditoria.registrar({
        actor,
        accion: 'PROVEEDOR_EDITADO',
        entidad: 'Proveedor',
        entidadId: proveedorId,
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
