import { Inject, Injectable, Logger } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';
import {
  UNIDAD_DE_TRABAJO,
  UnidadDeTrabajoPort,
} from 'src/common/transaccion/unidad-de-trabajo.port';

import { MotivoRevocacion } from '../../domain/enums/motivo-revocacion.enum';
import { RefreshInvalidoError } from '../../domain/errors/autenticacion.errors';
import { GRACIA_REUTILIZACION_MS } from '../../domain/policies/politica-sesion.policy';
import {
  SESION_REPOSITORY,
  SesionRepositoryPort,
} from '../../domain/ports/sesion-repository.port';
import {
  INTENTOS_AUTENTICACION,
  IntentosAutenticacionPort,
} from '../ports/intentos-autenticacion.port';
import { TOKENS, TokensPort } from '../ports/tokens.port';
import {
  AUTENTICACION_QUERY,
  AutenticacionQueryPort,
} from '../queries/autenticacion-query.port';
import { EmisionTokensService } from '../services/emision-tokens.service';
import { SesionEmitidaResult } from './iniciar-sesion.use-case';

export type RefrescarSesionInput = {
  refreshToken: string | null;
  ip: string | null;
  userAgent: string | null;
};

const LARGO_MAXIMO = 256;
const CUENTA_INEXISTENTE = {
  activo: false,
  eliminado: true,
  contrasenaActualizadaEn: null,
};

/**
 * Rota el refresh token (igual que el CRM): cada uno sirve una sola vez y
 * presentar uno ya canjeado revoca la sesión completa.
 */
@Injectable()
export class RefrescarSesionUseCase {
  private readonly logger = new Logger(RefrescarSesionUseCase.name);

  constructor(
    @Inject(SESION_REPOSITORY) private readonly sesiones: SesionRepositoryPort,
    @Inject(AUTENTICACION_QUERY)
    private readonly consultas: AutenticacionQueryPort,
    @Inject(TOKENS) private readonly tokens: TokensPort,
    @Inject(INTENTOS_AUTENTICACION)
    private readonly intentos: IntentosAutenticacionPort,
    private readonly emision: EmisionTokensService,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  async execute(input: RefrescarSesionInput): Promise<SesionEmitidaResult> {
    const ahora = this.reloj.ahora();
    const rechazar = async (
      motivo: string,
      usuarioId: number | null = null,
    ) => {
      await this.intentos.registrar({
        tipo: 'REFRESH',
        exitoso: false,
        motivo,
        usuarioId,
        correoHash: null,
        sucursalId: null,
        ip: input.ip,
        userAgent: input.userAgent,
        creadoEn: ahora,
      });
      return new RefreshInvalidoError();
    };

    const plano = input.refreshToken;
    if (!plano || plano.length > LARGO_MAXIMO)
      throw await rechazar('REFRESH_AUSENTE');

    const encontrado = await this.sesiones.findPorRefresh(
      this.tokens.hash(plano),
    );
    if (!encontrado) throw await rechazar('REFRESH_DESCONOCIDO');

    const { sesion, refresh } = encontrado;
    const usuarioId = sesion.usuarioId;

    if (refresh.usadoEn || refresh.revocadoEn) {
      const carreraBenigna =
        !refresh.revocadoEn &&
        refresh.usadoEn &&
        ahora.getTime() - refresh.usadoEn.getTime() < GRACIA_REUTILIZACION_MS;
      if (carreraBenigna) throw await rechazar('REFRESH_CARRERA', usuarioId);

      if (
        await this.sesiones.revocar(
          [sesion.id!],
          MotivoRevocacion.REUTILIZACION_REFRESH,
          ahora,
        )
      ) {
        this.logger.warn(
          `Refresh reutilizado: sesión ${sesion.id} del usuario ${usuarioId} revocada.`,
        );
      }
      throw await rechazar('REFRESH_REUTILIZADO', usuarioId);
    }

    const cuenta = await this.consultas.cuenta(usuarioId);
    const motivo = sesion.motivoInvalidez(cuenta ?? CUENTA_INEXISTENTE, ahora);
    if (motivo) throw await rechazar(motivo, usuarioId);
    if (refresh.expiraEn <= ahora)
      throw await rechazar('REFRESH_EXPIRADO', usuarioId);

    sesion.registrarActividad(ahora, input.ip, input.userAgent);
    const refreshToken = this.tokens.generarOpaco();
    const refreshExpiraEn = sesion.vencimientoRefresh(ahora);

    const rotado = await this.unidad.ejecutar(() =>
      this.sesiones.rotarRefresh(
        refresh.id,
        sesion,
        { hash: this.tokens.hash(refreshToken), expiraEn: refreshExpiraEn },
        ahora,
      ),
    );
    if (!rotado) throw await rechazar('REFRESH_CARRERA', usuarioId);

    await this.intentos.registrar({
      tipo: 'REFRESH',
      exitoso: true,
      motivo: null,
      usuarioId,
      correoHash: null,
      sucursalId: sesion.sucursalActivaId,
      ip: input.ip,
      userAgent: input.userAgent,
      creadoEn: ahora,
    });

    return {
      sesionId: sesion.id!,
      ...(await this.emision.acceso(sesion)),
      refreshToken,
      refreshExpiraEn,
      sucursalActivaId: sesion.sucursalActivaId,
      debeCambiarContrasena: cuenta!.debeCambiarContrasena,
    };
  }
}
