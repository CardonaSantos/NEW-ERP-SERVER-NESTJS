import { Inject, Injectable } from '@nestjs/common';

import { SesionEntity } from '../../domain/entities/sesion.entity';
import { TOKENS, TokensPort } from '../ports/tokens.port';
import {
  AUTENTICACION_QUERY,
  AutenticacionQueryPort,
} from '../queries/autenticacion-query.port';

export type AccesoEmitido = { accessToken: string; expiraEnSegundos: number };

/** Firma el access token de una sesión con la versión de permisos actual. */
@Injectable()
export class EmisionTokensService {
  constructor(
    @Inject(TOKENS) private readonly tokens: TokensPort,
    @Inject(AUTENTICACION_QUERY)
    private readonly consultas: AutenticacionQueryPort,
  ) {}

  async acceso(sesion: SesionEntity): Promise<AccesoEmitido> {
    const firmado = await this.tokens.firmarAcceso({
      sub: sesion.usuarioId,
      sid: sesion.id!,
      suc: sesion.sucursalActivaId,
      amr: sesion.metodos,
      auth_time: Math.floor(sesion.autenticadaEn.getTime() / 1000),
      pv: await this.consultas.versionPermisos(),
    });

    return {
      accessToken: firmado.token,
      expiraEnSegundos: firmado.expiraEnSegundos,
    };
  }
}
