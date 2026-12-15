import type { HabilidadUsuario } from 'src/common/autorizacion/habilidad';
import { empaquetarReglas } from 'src/common/autorizacion/habilidad';

import type { MiContexto } from '../../application/queries/autenticacion.read-model';
import type { AccesoEmitido } from '../../application/services/emision-tokens.service';
import type { SesionEmitidaResult } from '../../application/use-cases/iniciar-sesion.use-case';
import type { MiSesion } from '../../application/use-cases/listar-mis-sesiones.use-case';
import {
  AccesoResponseDto,
  MiContextoResponseDto,
  MiSesionResponseDto,
  SesionEmitidaResponseDto,
} from '../dto/autenticacion-response.dto';

export class AutenticacionPresenter {
  static acceso(r: AccesoEmitido): AccesoResponseDto {
    return {
      accessToken: r.accessToken,
      tokenType: 'Bearer',
      expiraEnSegundos: r.expiraEnSegundos,
    };
  }

  static sesion(
    r: SesionEmitidaResult,
    refreshEnCuerpo: boolean,
  ): SesionEmitidaResponseDto {
    return {
      ...AutenticacionPresenter.acceso(r),
      sesionId: r.sesionId,
      sucursalActivaId: r.sucursalActivaId,
      debeCambiarContrasena: r.debeCambiarContrasena,
      ...(refreshEnCuerpo
        ? {
            refreshToken: r.refreshToken,
            refreshExpiraEn: r.refreshExpiraEn.toISOString(),
          }
        : {}),
    };
  }

  static contexto(
    c: MiContexto,
    sesion: {
      sesionId: string;
      sucursalActivaId: number | null;
      habilidad: HabilidadUsuario;
    },
  ): MiContextoResponseDto {
    return {
      ...c,
      sesionId: sesion.sesionId,
      sucursalActivaId: sesion.sucursalActivaId,
      reglas: empaquetarReglas(sesion.habilidad),
    };
  }

  static miSesion(s: MiSesion): MiSesionResponseDto {
    return {
      id: s.id,
      plataforma: s.plataforma,
      ip: s.ip,
      userAgent: s.userAgent,
      sucursalActiva: s.sucursalActiva,
      creadaEn: s.creadaEn.toISOString(),
      ultimaActividadEn: s.ultimaActividadEn.toISOString(),
      expiraAbsolutaEn: s.expiraAbsolutaEn.toISOString(),
      actual: s.actual,
    };
  }
}
