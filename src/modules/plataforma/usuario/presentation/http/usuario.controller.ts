import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { Requiere } from 'src/common/autorizacion/acceso.decorators';
import {
  Actor,
  ActorHttp,
  origenDe,
} from 'src/common/autorizacion/actor.decorator';
import {
  presentarPaginado,
  RespuestaPaginada,
} from 'src/common/hexagonal/paginacion';
import { PERMISOS_PLATAFORMA } from 'src/modules/plataforma/plataforma.manifest';

import { ActualizarUsuarioUseCase } from '../../application/use-cases/actualizar-usuario.use-case';
import { CambiarEstadoUsuarioUseCase } from '../../application/use-cases/cambiar-estado-usuario.use-case';
import { CambiarSucursalesUsuarioUseCase } from '../../application/use-cases/cambiar-sucursales-usuario.use-case';
import { CrearUsuarioUseCase } from '../../application/use-cases/crear-usuario.use-case';
import { ListarUsuariosUseCase } from '../../application/use-cases/listar-usuarios.use-case';
import { ObtenerUsuarioUseCase } from '../../application/use-cases/obtener-usuario.use-case';
import { RestablecerContrasenaUseCase } from '../../application/use-cases/restablecer-contrasena.use-case';
import { ActualizarUsuarioDto } from '../dto/actualizar-usuario.dto';
import { CambiarSucursalesUsuarioDto } from '../dto/cambiar-sucursales-usuario.dto';
import { CrearUsuarioDto } from '../dto/crear-usuario.dto';
import { ListarUsuariosQueryDto } from '../dto/listar-usuarios-query.dto';
import { RestablecerContrasenaDto } from '../dto/restablecer-contrasena.dto';
import {
  UsuarioListadoResponseDto,
  UsuarioResponseDto,
} from '../dto/usuario-response.dto';
import { UsuarioPresenter } from '../presenters/usuario.presenter';

@ApiTags('usuarios')
@Controller('plataforma/usuarios')
export class UsuarioController {
  constructor(
    private readonly listarUsuarios: ListarUsuariosUseCase,
    private readonly obtenerUsuario: ObtenerUsuarioUseCase,
    private readonly crearUsuario: CrearUsuarioUseCase,
    private readonly actualizarUsuario: ActualizarUsuarioUseCase,
    private readonly cambiarEstado: CambiarEstadoUsuarioUseCase,
    private readonly restablecerContrasena: RestablecerContrasenaUseCase,
    private readonly cambiarSucursales: CambiarSucursalesUsuarioUseCase,
  ) {}

  @Get()
  @Requiere(PERMISOS_PLATAFORMA.USUARIO_VER)
  async listar(
    @Query() query: ListarUsuariosQueryDto,
  ): Promise<RespuestaPaginada<UsuarioListadoResponseDto>> {
    return presentarPaginado(
      await this.listarUsuarios.execute(query),
      UsuarioPresenter.item,
    );
  }

  @Get(':usuarioId')
  @Requiere(PERMISOS_PLATAFORMA.USUARIO_VER)
  async obtener(
    @Param('usuarioId', ParseIntPipe) usuarioId: number,
  ): Promise<UsuarioResponseDto> {
    return UsuarioPresenter.detalle(
      await this.obtenerUsuario.execute({ usuarioId }),
    );
  }

  /** Alta con contraseña temporal: el usuario la cambia en su primer ingreso. */
  @Post()
  @Requiere(PERMISOS_PLATAFORMA.USUARIO_GESTIONAR)
  async crear(
    @Body() dto: CrearUsuarioDto,
    @Actor() actor: ActorHttp,
  ): Promise<UsuarioResponseDto> {
    const { usuarioId } = await this.crearUsuario.execute({
      ...dto,
      actor: origenDe(actor),
    });
    return UsuarioPresenter.detalle(
      await this.obtenerUsuario.execute({ usuarioId }),
    );
  }

  @Patch(':usuarioId')
  @Requiere(PERMISOS_PLATAFORMA.USUARIO_GESTIONAR)
  async actualizar(
    @Param('usuarioId', ParseIntPipe) usuarioId: number,
    @Body() dto: ActualizarUsuarioDto,
    @Actor() actor: ActorHttp,
  ): Promise<UsuarioResponseDto> {
    await this.actualizarUsuario.execute({
      ...dto,
      usuarioId,
      actor: origenDe(actor),
    });
    return UsuarioPresenter.detalle(
      await this.obtenerUsuario.execute({ usuarioId }),
    );
  }

  @Post(':usuarioId/activar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_PLATAFORMA.USUARIO_GESTIONAR)
  async activar(
    @Param('usuarioId', ParseIntPipe) usuarioId: number,
    @Actor() actor: ActorHttp,
  ): Promise<UsuarioResponseDto> {
    await this.cambiarEstado.execute({
      usuarioId,
      activo: true,
      actor: origenDe(actor),
    });
    return UsuarioPresenter.detalle(
      await this.obtenerUsuario.execute({ usuarioId }),
    );
  }

  /** Corta su acceso en la siguiente petición. */
  @Post(':usuarioId/desactivar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_PLATAFORMA.USUARIO_GESTIONAR)
  async desactivar(
    @Param('usuarioId', ParseIntPipe) usuarioId: number,
    @Actor() actor: ActorHttp,
  ): Promise<UsuarioResponseDto> {
    await this.cambiarEstado.execute({
      usuarioId,
      activo: false,
      actor: origenDe(actor),
    });
    return UsuarioPresenter.detalle(
      await this.obtenerUsuario.execute({ usuarioId }),
    );
  }

  /** Fija una contraseña temporal y cierra sus sesiones. */
  @Post(':usuarioId/restablecer-contrasena')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_PLATAFORMA.USUARIO_GESTIONAR)
  async restablecer(
    @Param('usuarioId', ParseIntPipe) usuarioId: number,
    @Body() dto: RestablecerContrasenaDto,
    @Actor() actor: ActorHttp,
  ): Promise<UsuarioResponseDto> {
    await this.restablecerContrasena.execute({
      usuarioId,
      contrasenaTemporal: dto.contrasenaTemporal,
      actor: origenDe(actor),
    });
    return UsuarioPresenter.detalle(
      await this.obtenerUsuario.execute({ usuarioId }),
    );
  }

  /** Reemplaza el rol del usuario en cada sucursal. */
  @Put(':usuarioId/sucursales')
  @Requiere(PERMISOS_PLATAFORMA.USUARIO_GESTIONAR)
  async sucursales(
    @Param('usuarioId', ParseIntPipe) usuarioId: number,
    @Body() dto: CambiarSucursalesUsuarioDto,
    @Actor() actor: ActorHttp,
  ): Promise<UsuarioResponseDto> {
    await this.cambiarSucursales.execute({
      usuarioId,
      asignaciones: dto.asignaciones,
      actor: origenDe(actor),
    });
    return UsuarioPresenter.detalle(
      await this.obtenerUsuario.execute({ usuarioId }),
    );
  }
}
