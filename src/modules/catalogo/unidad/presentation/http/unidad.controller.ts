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

import { OpcionesQueryDto } from '../../../opciones-query.dto';
import { PERMISOS_CATALOGO } from '../../../catalogo.manifest';
import { ActualizarUnidadUseCase } from '../../application/use-cases/actualizar-unidad.use-case';
import { CambiarEstadoUnidadUseCase } from '../../application/use-cases/cambiar-estado-unidad.use-case';
import { CrearUnidadUseCase } from '../../application/use-cases/crear-unidad.use-case';
import { ListarUnidadUseCase } from '../../application/use-cases/listar-unidades.use-case';
import { ListarOpcionesUnidadUseCase } from '../../application/use-cases/listar-opciones-unidad.use-case';
import { ObtenerUnidadUseCase } from '../../application/use-cases/obtener-unidad.use-case';
import { ActualizarUnidadDto } from '../dto/actualizar-unidad.dto';
import { CrearUnidadDto } from '../dto/crear-unidad.dto';
import { ListarUnidadQueryDto } from '../dto/listar-unidades-query.dto';
import { UnidadResponseDto } from '../dto/unidad-response.dto';
import { UnidadPresenter } from '../presenters/unidad.presenter';

@ApiTags('unidades')
@Controller('catalogo/unidades')
export class UnidadController {
  constructor(
    private readonly listarUnidad: ListarUnidadUseCase,
    private readonly obtenerUnidad: ObtenerUnidadUseCase,
    private readonly crearUnidad: CrearUnidadUseCase,
    private readonly actualizarUnidad: ActualizarUnidadUseCase,
    private readonly cambiarEstado: CambiarEstadoUnidadUseCase,
    private readonly opciones: ListarOpcionesUnidadUseCase,
  ) {}

  @Get()
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  async listar(
    @Query() query: ListarUnidadQueryDto,
  ): Promise<RespuestaPaginada<UnidadResponseDto>> {
    return presentarPaginado(
      await this.listarUnidad.execute(query),
      UnidadPresenter.detalle,
    );
  }

  /** Activos para un select. */
  @Get('opciones')
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  listarOpciones(@Query() query: OpcionesQueryDto) {
    return this.opciones.execute(query);
  }

  @Get(':unidadId')
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  async obtener(
    @Param('unidadId', ParseIntPipe) unidadId: number,
  ): Promise<UnidadResponseDto> {
    return UnidadPresenter.detalle(
      await this.obtenerUnidad.execute({ unidadId }),
    );
  }

  @Post()
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async crear(
    @Body() dto: CrearUnidadDto,
    @Actor() actor: ActorHttp,
  ): Promise<UnidadResponseDto> {
    const { unidadId } = await this.crearUnidad.execute({
      ...dto,
      actor: origenDe(actor),
    });
    return UnidadPresenter.detalle(
      await this.obtenerUnidad.execute({ unidadId }),
    );
  }

  @Patch(':unidadId')
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async actualizar(
    @Param('unidadId', ParseIntPipe) unidadId: number,
    @Body() dto: ActualizarUnidadDto,
    @Actor() actor: ActorHttp,
  ): Promise<UnidadResponseDto> {
    await this.actualizarUnidad.execute({
      ...dto,
      unidadId,
      actor: origenDe(actor),
    });
    return UnidadPresenter.detalle(
      await this.obtenerUnidad.execute({ unidadId }),
    );
  }

  @Post(':unidadId/activar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async activar(
    @Param('unidadId', ParseIntPipe) unidadId: number,
    @Actor() actor: ActorHttp,
  ): Promise<UnidadResponseDto> {
    await this.cambiarEstado.execute({
      unidadId,
      activa: true,
      actor: origenDe(actor),
    });
    return UnidadPresenter.detalle(
      await this.obtenerUnidad.execute({ unidadId }),
    );
  }

  @Post(':unidadId/desactivar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async desactivar(
    @Param('unidadId', ParseIntPipe) unidadId: number,
    @Actor() actor: ActorHttp,
  ): Promise<UnidadResponseDto> {
    await this.cambiarEstado.execute({
      unidadId,
      activa: false,
      actor: origenDe(actor),
    });
    return UnidadPresenter.detalle(
      await this.obtenerUnidad.execute({ unidadId }),
    );
  }
}
