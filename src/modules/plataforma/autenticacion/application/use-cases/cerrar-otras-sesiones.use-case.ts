import { Inject, Injectable } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';

import { MotivoRevocacion } from '../../domain/enums/motivo-revocacion.enum';
import {
  SESION_REPOSITORY,
  SesionRepositoryPort,
} from '../../domain/ports/sesion-repository.port';

@Injectable()
export class CerrarOtrasSesionesUseCase {
  constructor(
    @Inject(SESION_REPOSITORY) private readonly sesiones: SesionRepositoryPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  async execute(input: {
    usuarioId: number;
    sesionId: string;
  }): Promise<{ revocadas: number }> {
    const ids = await this.sesiones.idsSinRevocar(
      input.usuarioId,
      input.sesionId,
    );
    const revocadas = await this.sesiones.revocar(
      ids,
      MotivoRevocacion.CERRAR_OTRAS,
      this.reloj.ahora(),
    );
    return { revocadas };
  }
}
