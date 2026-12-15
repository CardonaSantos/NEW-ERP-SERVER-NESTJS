import { Inject, Injectable } from '@nestjs/common';

import {
  SesionNoEncontradaError,
  SucursalNoAsignadaError,
} from '../../domain/errors/autenticacion.errors';
import {
  SESION_REPOSITORY,
  SesionRepositoryPort,
} from '../../domain/ports/sesion-repository.port';
import {
  AUTENTICACION_QUERY,
  AutenticacionQueryPort,
} from '../queries/autenticacion-query.port';
import {
  AccesoEmitido,
  EmisionTokensService,
} from '../services/emision-tokens.service';

export type CambiarSucursalActivaInput = {
  usuarioId: number;
  sesionId: string;
  sucursalId: number;
};

export type CambiarSucursalActivaResult = AccesoEmitido & {
  sucursalActivaId: number;
};

/** Elegir sucursal: solo una asignada y activa. Devuelve un access nuevo. */
@Injectable()
export class CambiarSucursalActivaUseCase {
  constructor(
    @Inject(SESION_REPOSITORY) private readonly sesiones: SesionRepositoryPort,
    @Inject(AUTENTICACION_QUERY)
    private readonly consultas: AutenticacionQueryPort,
    private readonly emision: EmisionTokensService,
  ) {}

  async execute(
    input: CambiarSucursalActivaInput,
  ): Promise<CambiarSucursalActivaResult> {
    const asignadas = await this.consultas.sucursalesAsignadas(input.usuarioId);
    if (!asignadas.some((s) => s.id === input.sucursalId)) {
      throw new SucursalNoAsignadaError();
    }

    const sesion = await this.sesiones.findById(input.sesionId);
    if (!sesion || sesion.usuarioId !== input.usuarioId) {
      throw new SesionNoEncontradaError();
    }

    sesion.cambiarSucursal(input.sucursalId);
    await this.sesiones.update(sesion);

    return {
      ...(await this.emision.acceso(sesion)),
      sucursalActivaId: input.sucursalId,
    };
  }
}
