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

import { ProveedorEntity } from '../../domain/entities/proveedor.entity';
import {
  PROVEEDOR_REPOSITORY,
  ProveedorRepositoryPort,
} from '../../domain/ports/proveedor-repository.port';
import { CrearProveedorProps } from '../../domain/props/proveedor.props';

export type CrearProveedorInput = CrearProveedorProps & {
  actor: ActorAuditoria;
};

export type CrearProveedorResult = { proveedorId: number };

@Injectable()
export class CrearProveedorUseCase {
  constructor(
    @Inject(PROVEEDOR_REPOSITORY)
    private readonly repositorio: ProveedorRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: CrearProveedorInput): Promise<CrearProveedorResult> {
    const { actor, ...datos } = input;

    return this.unidad.ejecutar(async () => {
      const nueva = ProveedorEntity.create(
        { ...datos, creadoPorId: actor.usuarioId },
        this.reloj.ahora(),
      );
      const creada = await this.repositorio.create(nueva);

      await this.auditoria.registrar({
        actor,
        accion: 'PROVEEDOR_CREADO',
        entidad: 'Proveedor',
        entidadId: creada.id!,
      });

      return { proveedorId: creada.id! };
    });
  }
}
