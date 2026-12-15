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

import { AtributoValorEntity } from '../../domain/entities/atributo-valor.entity';
import { AtributoNoEncontradoError } from '../../domain/errors/atributo.errors';
import { validarAtributoValorColeccion } from '../../domain/policies/atributo-valor-coleccion.policy';
import {
  ATRIBUTO_VALOR_REPOSITORY,
  AtributoValorRepositoryPort,
} from '../../domain/ports/atributo-valor-repository.port';
import { AtributoValorInput } from '../../domain/props/atributo-valor.props';

export type ReemplazarValoresAtributoInput = {
  actor: ActorAuditoria;
  atributoId: number;
  items: AtributoValorInput[];
};

/** Guarda la lista completa de valores de el atributo en una sola operación. */
@Injectable()
export class ReemplazarValoresAtributoUseCase {
  constructor(
    @Inject(ATRIBUTO_VALOR_REPOSITORY)
    private readonly repositorio: AtributoValorRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
  ) {}

  execute(input: ReemplazarValoresAtributoInput): Promise<void> {
    const items = input.items.map((i) => AtributoValorEntity.create(i));
    validarAtributoValorColeccion(items);

    return this.unidad.ejecutar(async () => {
      if (!(await this.repositorio.existePadre(input.atributoId))) {
        throw new AtributoNoEncontradoError();
      }

      await this.repositorio.sincronizar(input.atributoId, items);

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'ATRIBUTO_V_A_L_O_R_E_S_REEMPLAZADOS',
        entidad: 'Atributo',
        entidadId: input.atributoId,
      });
    });
  }
}
