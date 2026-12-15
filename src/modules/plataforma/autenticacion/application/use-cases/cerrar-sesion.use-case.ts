import { Inject, Injectable } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';

import { MotivoRevocacion } from '../../domain/enums/motivo-revocacion.enum';
import {
  SESION_REPOSITORY,
  SesionRepositoryPort,
} from '../../domain/ports/sesion-repository.port';

/** Logout: el access y el refresh de esta sesión dejan de servir al instante. */
@Injectable()
export class CerrarSesionUseCase {
  constructor(
    @Inject(SESION_REPOSITORY) private readonly sesiones: SesionRepositoryPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  async execute(input: { sesionId: string }): Promise<{ revocada: boolean }> {
    const n = await this.sesiones.revocar(
      [input.sesionId],
      MotivoRevocacion.LOGOUT,
      this.reloj.ahora(),
    );
    return { revocada: n > 0 };
  }
}
