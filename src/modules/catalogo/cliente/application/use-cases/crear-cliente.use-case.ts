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

import { ClienteEntity } from '../../domain/entities/cliente.entity';
import {
  CLIENTE_REPOSITORY,
  ClienteRepositoryPort,
} from '../../domain/ports/cliente-repository.port';
import { CrearClienteProps } from '../../domain/props/cliente.props';

export type CrearClienteInput = CrearClienteProps & { actor: ActorAuditoria };

export type CrearClienteResult = { clienteId: number };

@Injectable()
export class CrearClienteUseCase {
  constructor(
    @Inject(CLIENTE_REPOSITORY)
    private readonly repositorio: ClienteRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: CrearClienteInput): Promise<CrearClienteResult> {
    const { actor, ...datos } = input;

    return this.unidad.ejecutar(async () => {
      const nueva = ClienteEntity.create(
        { ...datos, creadoPorId: actor.usuarioId },
        this.reloj.ahora(),
      );
      const creada = await this.repositorio.create(nueva);

      await this.auditoria.registrar({
        actor,
        accion: 'CLIENTE_CREADO',
        entidad: 'Cliente',
        entidadId: creada.id!,
      });

      return { clienteId: creada.id! };
    });
  }
}
