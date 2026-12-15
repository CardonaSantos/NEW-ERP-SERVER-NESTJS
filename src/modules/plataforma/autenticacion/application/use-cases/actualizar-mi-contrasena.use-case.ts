import { Inject, Injectable } from '@nestjs/common';

import type { ActorAuditoria } from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';
import {
  USUARIO,
  UsuarioFacadePort,
} from 'src/modules/plataforma/usuario/public/usuario.facade.port';

import { MotivoRevocacion } from '../../domain/enums/motivo-revocacion.enum';
import { SesionNoEncontradaError } from '../../domain/errors/autenticacion.errors';
import {
  SESION_REPOSITORY,
  SesionRepositoryPort,
} from '../../domain/ports/sesion-repository.port';
import {
  AccesoEmitido,
  EmisionTokensService,
} from '../services/emision-tokens.service';

export type ActualizarMiContrasenaInput = {
  actor: ActorAuditoria;
  sesionId: string;
  contrasenaActual: string;
  contrasenaNueva: string;
};

export type ActualizarMiContrasenaResult = AccesoEmitido & {
  sesionesCerradas: number;
};

/**
 * Cambia la contraseña propia (también la temporal del primer ingreso).
 * La sesión actual sigue con un access nuevo; las demás se cierran.
 */
@Injectable()
export class ActualizarMiContrasenaUseCase {
  constructor(
    @Inject(USUARIO) private readonly usuarios: UsuarioFacadePort,
    @Inject(SESION_REPOSITORY) private readonly sesiones: SesionRepositoryPort,
    private readonly emision: EmisionTokensService,
  ) {}

  async execute(
    input: ActualizarMiContrasenaInput,
  ): Promise<ActualizarMiContrasenaResult> {
    const { cambiadaEn } = await this.usuarios.cambiarMiContrasena({
      actor: input.actor,
      contrasenaActual: input.contrasenaActual,
      contrasenaNueva: input.contrasenaNueva,
    });

    const sesion = await this.sesiones.findById(input.sesionId);
    if (!sesion) throw new SesionNoEncontradaError();

    // Acaba de presentar la contraseña: la sesión queda autenticada después
    // del cambio y la cadena de guards la sigue aceptando.
    sesion.reautenticar(cambiadaEn);
    await this.sesiones.update(sesion);

    const otras = await this.sesiones.idsSinRevocar(
      input.actor.usuarioId,
      input.sesionId,
    );
    const sesionesCerradas = await this.sesiones.revocar(
      otras,
      MotivoRevocacion.CONTRASENA_CAMBIADA,
      cambiadaEn,
    );

    return { ...(await this.emision.acceso(sesion)), sesionesCerradas };
  }
}
