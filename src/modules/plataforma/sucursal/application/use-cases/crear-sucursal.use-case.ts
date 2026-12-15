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

import { SucursalEntity } from '../../domain/entities/sucursal.entity';
import {
  LimiteSucursalesAlcanzadoError,
  SucursalMunicipioInvalidoError,
} from '../../domain/errors/sucursal.errors';
import { excedeLimite } from '../../domain/policies/limite-licencia.policy';
import {
  SUCURSAL_REPOSITORY,
  SucursalRepositoryPort,
} from '../../domain/ports/sucursal-repository.port';
import { CrearSucursalProps } from '../../domain/props/sucursal.props';

export type CrearSucursalInput = CrearSucursalProps & { actor: ActorAuditoria };

export type CrearSucursalResult = { sucursalId: number };

@Injectable()
export class CrearSucursalUseCase {
  constructor(
    @Inject(SUCURSAL_REPOSITORY)
    private readonly sucursales: SucursalRepositoryPort,
    @Inject(EMPRESA) private readonly empresa: EmpresaFacadePort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: CrearSucursalInput): Promise<CrearSucursalResult> {
    const { actor, ...datos } = input;

    return this.unidad.ejecutar(async () => {
      const sucursal = SucursalEntity.create(datos, this.reloj.ahora());

      if (
        !(await this.sucursales.municipioEnDepartamento(
          sucursal.departamentoId,
          sucursal.municipioId,
        ))
      ) {
        throw new SucursalMunicipioInvalidoError();
      }

      const { limiteSucursales } = await this.empresa.limitesLicencia();
      if (
        excedeLimite(await this.sucursales.contarActivas(), limiteSucursales)
      ) {
        throw new LimiteSucursalesAlcanzadoError();
      }

      const creada = await this.sucursales.create(sucursal);

      await this.auditoria.registrar({
        actor,
        accion: 'SUCURSAL_CREADA',
        entidad: 'Sucursal',
        entidadId: creada.id!,
        sucursalId: creada.id,
      });

      return { sucursalId: creada.id! };
    });
  }
}
