import { Inject, Injectable } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';
import {
  USUARIO,
  UsuarioFacadePort,
} from 'src/modules/plataforma/usuario/public/usuario.facade.port';

import { SesionEntity } from '../../domain/entities/sesion.entity';
import { MetodoAutenticacion } from '../../domain/enums/metodo-autenticacion.enum';
import { PlataformaSesion } from '../../domain/enums/plataforma-sesion.enum';
import { CredencialesInvalidasError } from '../../domain/errors/autenticacion.errors';
import { sucursalInicial } from '../../domain/policies/sesion-vigente.policy';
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

export type IniciarSesionInput = {
  correo: string;
  contrasena: string;
  plataforma: PlataformaSesion.WEB | PlataformaSesion.ANDROID;
  instalacionId: string | null;
  ip: string | null;
  userAgent: string | null;
};

export type SesionEmitidaResult = {
  sesionId: string;
  accessToken: string;
  expiraEnSegundos: number;
  refreshToken: string;
  refreshExpiraEn: Date;
  sucursalActivaId: number | null;
  debeCambiarContrasena: boolean;
};

/**
 * Login con correo y contraseña: crea la sesión con su refresh token y, si
 * el usuario tiene una sola sucursal (o su predeterminada), la deja activa.
 */
@Injectable()
export class IniciarSesionUseCase {
  constructor(
    @Inject(USUARIO) private readonly usuarios: UsuarioFacadePort,
    @Inject(SESION_REPOSITORY) private readonly sesiones: SesionRepositoryPort,
    @Inject(AUTENTICACION_QUERY)
    private readonly consultas: AutenticacionQueryPort,
    @Inject(TOKENS) private readonly tokens: TokensPort,
    @Inject(INTENTOS_AUTENTICACION)
    private readonly intentos: IntentosAutenticacionPort,
    private readonly emision: EmisionTokensService,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  async execute(input: IniciarSesionInput): Promise<SesionEmitidaResult> {
    const correoHash = this.tokens.hash(input.correo.trim().toLowerCase());
    const intento = {
      tipo: 'LOGIN' as const,
      correoHash,
      ip: input.ip,
      userAgent: input.userAgent,
    };

    const resultado = await this.usuarios.autenticarConContrasena({
      correo: input.correo,
      contrasena: input.contrasena,
    });

    if (resultado.aceptado === false) {
      await this.intentos.registrar({
        ...intento,
        exitoso: false,
        motivo: resultado.motivo,
        usuarioId: resultado.usuarioId,
        sucursalId: null,
        creadoEn: this.reloj.ahora(),
      });
      throw new CredencialesInvalidasError();
    }

    const ahora = this.reloj.ahora();
    const [cuenta, asignadas] = await Promise.all([
      this.consultas.cuenta(resultado.usuarioId),
      this.consultas.sucursalesAsignadas(resultado.usuarioId),
    ]);

    const sesion = SesionEntity.iniciar(
      {
        usuarioId: resultado.usuarioId,
        plataforma: input.plataforma,
        sucursalActivaId: sucursalInicial(
          asignadas.map((s) => s.id),
          cuenta?.sucursalPredeterminadaId ?? null,
        ),
        instalacionId: input.instalacionId,
        metodos: [MetodoAutenticacion.CONTRASENA],
        ip: input.ip,
        userAgent: input.userAgent,
      },
      ahora,
    );

    const refreshToken = this.tokens.generarOpaco();
    const refreshExpiraEn = sesion.vencimientoRefresh(ahora);
    const creada = await this.sesiones.create(sesion, {
      hash: this.tokens.hash(refreshToken),
      expiraEn: refreshExpiraEn,
    });
    const acceso = await this.emision.acceso(creada);

    await this.intentos.registrar({
      ...intento,
      exitoso: true,
      motivo: null,
      usuarioId: resultado.usuarioId,
      sucursalId: creada.sucursalActivaId,
      creadoEn: ahora,
    });

    return {
      sesionId: creada.id!,
      ...acceso,
      refreshToken,
      refreshExpiraEn,
      sucursalActivaId: creada.sucursalActivaId,
      debeCambiarContrasena: resultado.debeCambiarContrasena,
    };
  }
}
