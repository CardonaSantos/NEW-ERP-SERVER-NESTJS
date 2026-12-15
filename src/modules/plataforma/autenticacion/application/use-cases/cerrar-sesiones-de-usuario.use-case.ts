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

import { MotivoRevocacion } from '../../domain/enums/motivo-revocacion.enum';
import {
  SESION_REPOSITORY,
  SesionRepositoryPort,
} from '../../domain/ports/sesion-repository.port';

export type CerrarSesionesDeUsuarioInput = {
  actor: ActorAuditoria;
  usuarioId: number;
};

/** El admin cierra todas las sesiones de un usuario. */
@Injectable()
export class CerrarSesionesDeUsuarioUseCase {
  constructor(
    @Inject(SESION_REPOSITORY) private readonly sesiones: SesionRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: CerrarSesionesDeUsuarioInput): Promise<{ revocadas: number }> {
    return this.unidad.ejecutar(async () => {
      const ids = await this.sesiones.idsSinRevocar(input.usuarioId);
      const revocadas = await this.sesiones.revocar(
        ids,
        MotivoRevocacion.REVOCADA_POR_ADMIN,
        this.reloj.ahora(),
      );

      if (revocadas > 0) {
        await this.auditoria.registrar({
          actor: input.actor,
          accion: 'SESIONES_CERRADAS',
          entidad: 'Usuario',
          entidadId: input.usuarioId,
          cambios: [
            { campo: 'sesiones', anterior: String(revocadas), nuevo: '0' },
          ],
        });
      }

      return { revocadas };
    });
  }
}
