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

import { ActualizarSucursalUseCase } from '../../application/use-cases/actualizar-sucursal.use-case';
import { CambiarEstadoSucursalUseCase } from '../../application/use-cases/cambiar-estado-sucursal.use-case';
import { CrearSucursalUseCase } from '../../application/use-cases/crear-sucursal.use-case';
import { ListarSucursalesUseCase } from '../../application/use-cases/listar-sucursales.use-case';
import { ObtenerSucursalUseCase } from '../../application/use-cases/obtener-sucursal.use-case';
import { ActualizarSucursalDto } from '../dto/actualizar-sucursal.dto';
import { CrearSucursalDto } from '../dto/crear-sucursal.dto';
import { ListarSucursalesQueryDto } from '../dto/listar-sucursales-query.dto';
import {
  SucursalListadoResponseDto,
  SucursalResponseDto,
} from '../dto/sucursal-response.dto';
import { SucursalPresenter } from '../presenters/sucursal.presenter';

@ApiTags('sucursales')
@Controller('plataforma/sucursales')
export class SucursalController {
  constructor(
    private readonly listarSucursales: ListarSucursalesUseCase,
    private readonly obtenerSucursal: ObtenerSucursalUseCase,
    private readonly crearSucursal: CrearSucursalUseCase,
    private readonly actualizarSucursal: ActualizarSucursalUseCase,
    private readonly cambiarEstado: CambiarEstadoSucursalUseCase,
  ) {}

  @Get()
  @Requiere(PERMISOS_PLATAFORMA.SUCURSAL_VER)
  async listar(
    @Query() query: ListarSucursalesQueryDto,
  ): Promise<RespuestaPaginada<SucursalListadoResponseDto>> {
    return presentarPaginado(
      await this.listarSucursales.execute(query),
      SucursalPresenter.item,
    );
  }

  @Get(':sucursalId')
  @Requiere(PERMISOS_PLATAFORMA.SUCURSAL_VER)
  async obtener(
    @Param('sucursalId', ParseIntPipe) sucursalId: number,
  ): Promise<SucursalResponseDto> {
    return SucursalPresenter.detalle(
      await this.obtenerSucursal.execute({ sucursalId }),
    );
  }

  @Post()
  @Requiere(PERMISOS_PLATAFORMA.SUCURSAL_GESTIONAR)
  async crear(
    @Body() dto: CrearSucursalDto,
    @Actor() actor: ActorHttp,
  ): Promise<SucursalResponseDto> {
    const { sucursalId } = await this.crearSucursal.execute({
      ...dto,
      actor: origenDe(actor),
    });
    return SucursalPresenter.detalle(
      await this.obtenerSucursal.execute({ sucursalId }),
    );
  }

  @Patch(':sucursalId')
  @Requiere(PERMISOS_PLATAFORMA.SUCURSAL_GESTIONAR)
  async actualizar(
    @Param('sucursalId', ParseIntPipe) sucursalId: number,
    @Body() dto: ActualizarSucursalDto,
    @Actor() actor: ActorHttp,
  ): Promise<SucursalResponseDto> {
    await this.actualizarSucursal.execute({
      ...dto,
      sucursalId,
      actor: origenDe(actor),
    });
    return SucursalPresenter.detalle(
      await this.obtenerSucursal.execute({ sucursalId }),
    );
  }

  @Post(':sucursalId/activar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_PLATAFORMA.SUCURSAL_GESTIONAR)
  async activar(
    @Param('sucursalId', ParseIntPipe) sucursalId: number,
    @Actor() actor: ActorHttp,
  ): Promise<SucursalResponseDto> {
    await this.cambiarEstado.execute({
      sucursalId,
      activa: true,
      actor: origenDe(actor),
    });
    return SucursalPresenter.detalle(
      await this.obtenerSucursal.execute({ sucursalId }),
    );
  }

  /** Quien la tenía activa deja de operar en ella en la siguiente petición. */
  @Post(':sucursalId/desactivar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_PLATAFORMA.SUCURSAL_GESTIONAR)
  async desactivar(
    @Param('sucursalId', ParseIntPipe) sucursalId: number,
    @Actor() actor: ActorHttp,
  ): Promise<SucursalResponseDto> {
    await this.cambiarEstado.execute({
      sucursalId,
      activa: false,
      actor: origenDe(actor),
    });
    return SucursalPresenter.detalle(
      await this.obtenerSucursal.execute({ sucursalId }),
    );
  }
}
