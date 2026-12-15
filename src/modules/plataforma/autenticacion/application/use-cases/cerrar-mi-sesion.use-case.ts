import { Inject, Injectable } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';

import { MotivoRevocacion } from '../../domain/enums/motivo-revocacion.enum';
import { SesionNoEncontradaError } from '../../domain/errors/autenticacion.errors';
import {
  SESION_REPOSITORY,
  SesionRepositoryPort,
} from '../../domain/ports/sesion-repository.port';

/** Cierra una sesión propia (p. ej. un teléfono perdido). */
@Injectable()
export class CerrarMiSesionUseCase {
  constructor(
    @Inject(SESION_REPOSITORY) private readonly sesiones: SesionRepositoryPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  async execute(input: {
    usuarioId: number;
    sesionId: string;
  }): Promise<{ revocada: true }> {
    const sesion = await this.sesiones.findById(input.sesionId);
    // La de otro usuario no se encuentra, igual que una que no existe.
    if (!sesion || sesion.usuarioId !== input.usuarioId) {
      throw new SesionNoEncontradaError();
    }

    await this.sesiones.revocar(
      [input.sesionId],
      MotivoRevocacion.REVOCADA_POR_USUARIO,
      this.reloj.ahora(),
    );
    return { revocada: true };
  }
}
