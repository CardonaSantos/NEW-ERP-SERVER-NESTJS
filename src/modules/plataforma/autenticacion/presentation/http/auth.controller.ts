import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Req,
  Res,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';

import {
  LimitarIntentos,
  Public,
  SoloAutenticado,
} from 'src/common/autorizacion/acceso.decorators';
import {
  Actor,
  ActorHttp,
  Cliente,
  ClienteHttp,
  origenDe,
} from 'src/common/autorizacion/actor.decorator';

import { ActualizarMiContrasenaUseCase } from '../../application/use-cases/actualizar-mi-contrasena.use-case';
import { CambiarSucursalActivaUseCase } from '../../application/use-cases/cambiar-sucursal-activa.use-case';
import { CerrarMiSesionUseCase } from '../../application/use-cases/cerrar-mi-sesion.use-case';
import { CerrarOtrasSesionesUseCase } from '../../application/use-cases/cerrar-otras-sesiones.use-case';
import { CerrarSesionUseCase } from '../../application/use-cases/cerrar-sesion.use-case';
import { IniciarSesionUseCase } from '../../application/use-cases/iniciar-sesion.use-case';
import { ListarMisSesionesUseCase } from '../../application/use-cases/listar-mis-sesiones.use-case';
import { ObtenerMiContextoUseCase } from '../../application/use-cases/obtener-mi-contexto.use-case';
import { RefrescarSesionUseCase } from '../../application/use-cases/refrescar-sesion.use-case';
import { PlataformaSesion } from '../../domain/enums/plataforma-sesion.enum';
import {
  AccesoResponseDto,
  MiContextoResponseDto,
  MiSesionResponseDto,
  SesionEmitidaResponseDto,
} from '../dto/autenticacion-response.dto';
import { CambiarMiContrasenaDto } from '../dto/cambiar-mi-contrasena.dto';
import { CambiarSucursalDto } from '../dto/cambiar-sucursal.dto';
import { LoginDto } from '../dto/login.dto';
import { RefreshDto } from '../dto/refresh.dto';
import { AutenticacionPresenter } from '../presenters/autenticacion.presenter';
import {
  borrarCookieRefresh,
  escribirCookieRefresh,
  leerCookieRefresh,
  traeCabeceraAjax,
} from './cookie-refresh';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly iniciarSesion: IniciarSesionUseCase,
    private readonly refrescarSesion: RefrescarSesionUseCase,
    private readonly cerrarSesion: CerrarSesionUseCase,
    private readonly obtenerMiContexto: ObtenerMiContextoUseCase,
    private readonly cambiarSucursalActiva: CambiarSucursalActivaUseCase,
    private readonly actualizarMiContrasena: ActualizarMiContrasenaUseCase,
    private readonly listarMisSesiones: ListarMisSesionesUseCase,
    private readonly cerrarMiSesion: CerrarMiSesionUseCase,
    private readonly cerrarOtrasSesiones: CerrarOtrasSesionesUseCase,
  ) {}

  @Post('login')
  @Public()
  @LimitarIntentos('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Cliente() cliente: ClienteHttp,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SesionEmitidaResponseDto> {
    const plataforma = dto.plataforma ?? PlataformaSesion.WEB;
    const r = await this.iniciarSesion.execute({
      correo: dto.correo,
      contrasena: dto.contrasena,
      plataforma,
      instalacionId: dto.instalacionId ?? null,
      ...cliente,
    });

    const web = plataforma === PlataformaSesion.WEB;
    if (web) escribirCookieRefresh(res, r.refreshToken, r.refreshExpiraEn);
    return AutenticacionPresenter.sesion(r, !web);
  }

  /** Android manda el refresh en el cuerpo; la web en la cookie más `X-Requested-With`. */
  @Post('refresh')
  @Public()
  @LimitarIntentos('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Body() dto: RefreshDto,
    @Cliente() cliente: ClienteHttp,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SesionEmitidaResponseDto> {
    const enCuerpo = Boolean(dto.refreshToken);

    if (enCuerpo) {
      const r = await this.refrescarSesion.execute({
        refreshToken: dto.refreshToken,
        ...cliente,
      });
      return AutenticacionPresenter.sesion(r, true);
    }

    try {
      // Sin la cabecera se trata como si no hubiera refresh (mismo 401).
      const r = await this.refrescarSesion.execute({
        refreshToken: traeCabeceraAjax(req) ? leerCookieRefresh(req) : null,
        ...cliente,
      });
      escribirCookieRefresh(res, r.refreshToken, r.refreshExpiraEn);
      return AutenticacionPresenter.sesion(r, false);
    } catch (error) {
      borrarCookieRefresh(res);
      throw error;
    }
  }

  @Post('logout')
  @SoloAutenticado({ conContrasenaTemporal: true })
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @Actor() actor: ActorHttp,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.cerrarSesion.execute({ sesionId: actor.sesionId });
    borrarCookieRefresh(res);
  }

  /** Quién soy, mis sucursales, módulos activos y reglas CASL para la UI. */
  @Get('me')
  @SoloAutenticado({ conContrasenaTemporal: true })
  async me(@Actor() actor: ActorHttp): Promise<MiContextoResponseDto> {
    const contexto = await this.obtenerMiContexto.execute({
      usuarioId: actor.usuarioId,
    });
    return AutenticacionPresenter.contexto(contexto, actor);
  }

  @Post('sucursal')
  @SoloAutenticado()
  @HttpCode(HttpStatus.OK)
  async sucursal(
    @Body() dto: CambiarSucursalDto,
    @Actor() actor: ActorHttp,
  ): Promise<AccesoResponseDto & { sucursalActivaId: number }> {
    const r = await this.cambiarSucursalActiva.execute({
      usuarioId: actor.usuarioId,
      sesionId: actor.sesionId,
      sucursalId: dto.sucursalId,
    });
    return {
      ...AutenticacionPresenter.acceso(r),
      sucursalActivaId: r.sucursalActivaId,
    };
  }

  /** También sirve para la contraseña temporal del primer ingreso. */
  @Put('mi-contrasena')
  @SoloAutenticado({ conContrasenaTemporal: true })
  @LimitarIntentos('contrasena')
  async miContrasena(
    @Body() dto: CambiarMiContrasenaDto,
    @Actor() actor: ActorHttp,
  ): Promise<AccesoResponseDto & { sesionesCerradas: number }> {
    const r = await this.actualizarMiContrasena.execute({
      actor: origenDe(actor),
      sesionId: actor.sesionId,
      contrasenaActual: dto.contrasenaActual,
      contrasenaNueva: dto.contrasenaNueva,
    });
    return {
      ...AutenticacionPresenter.acceso(r),
      sesionesCerradas: r.sesionesCerradas,
    };
  }

  @Get('sesiones')
  @SoloAutenticado()
  async sesiones(@Actor() actor: ActorHttp): Promise<MiSesionResponseDto[]> {
    const sesiones = await this.listarMisSesiones.execute({
      usuarioId: actor.usuarioId,
      sesionId: actor.sesionId,
    });
    return sesiones.map(AutenticacionPresenter.miSesion);
  }

  @Post('sesiones/cerrar-otras')
  @SoloAutenticado()
  @HttpCode(HttpStatus.OK)
  async cerrarOtras(@Actor() actor: ActorHttp): Promise<{ revocadas: number }> {
    return this.cerrarOtrasSesiones.execute({
      usuarioId: actor.usuarioId,
      sesionId: actor.sesionId,
    });
  }

  @Delete('sesiones/:sesionId')
  @SoloAutenticado()
  async cerrarUna(
    @Param('sesionId', ParseUUIDPipe) sesionId: string,
    @Actor() actor: ActorHttp,
  ): Promise<{ revocada: true }> {
    return this.cerrarMiSesion.execute({
      usuarioId: actor.usuarioId,
      sesionId,
    });
  }
}
