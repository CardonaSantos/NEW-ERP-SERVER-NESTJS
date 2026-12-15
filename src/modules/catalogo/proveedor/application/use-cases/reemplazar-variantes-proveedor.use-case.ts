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

import { ProveedorNoEncontradoError } from '../../domain/errors/proveedor.errors';
import {
  PROVEEDOR_REPOSITORY,
  ProveedorRepositoryPort,
} from '../../domain/ports/proveedor-repository.port';
import {
  PROVEEDOR_VARIANTE_REPOSITORY,
  ProveedorVarianteRepositoryPort,
} from '../../domain/ports/proveedor-variante-repository.port';
import {
  normalizarVariantesDelProveedor,
  VarianteDelProveedorEntrada,
} from '../../domain/policies/proveedor-variante-coleccion.policy';

export type ReemplazarVariantesProveedorInput = {
  actor: ActorAuditoria;
  proveedorId: number;
  variantes: VarianteDelProveedorEntrada[];
};

/** Qué variantes surte el proveedor y con qué código las llama él. */
@Injectable()
export class ReemplazarVariantesProveedorUseCase {
  constructor(
    @Inject(PROVEEDOR_REPOSITORY)
    private readonly proveedores: ProveedorRepositoryPort,
    @Inject(PROVEEDOR_VARIANTE_REPOSITORY)
    private readonly repositorio: ProveedorVarianteRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
  ) {}

  execute(input: ReemplazarVariantesProveedorInput): Promise<void> {
    return this.unidad.ejecutar(async () => {
      if (!(await this.proveedores.findById(input.proveedorId))) {
        throw new ProveedorNoEncontradoError();
      }
      await this.repositorio.reemplazar(
        input.proveedorId,
        normalizarVariantesDelProveedor(input.variantes),
      );
      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'PROVEEDOR_VARIANTES_CAMBIADAS',
        entidad: 'Proveedor',
        entidadId: input.proveedorId,
      });
    });
  }
}
