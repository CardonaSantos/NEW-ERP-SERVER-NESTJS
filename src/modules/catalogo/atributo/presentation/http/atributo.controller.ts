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
import { ActualizarAtributoUseCase } from '../../application/use-cases/actualizar-atributo.use-case';
import { CambiarEstadoAtributoUseCase } from '../../application/use-cases/cambiar-estado-atributo.use-case';
import { CrearAtributoUseCase } from '../../application/use-cases/crear-atributo.use-case';
import { ListarAtributoUseCase } from '../../application/use-cases/listar-atributos.use-case';
import { ListarOpcionesAtributoUseCase } from '../../application/use-cases/listar-opciones-atributo.use-case';
import { ObtenerAtributoUseCase } from '../../application/use-cases/obtener-atributo.use-case';
import { ActualizarAtributoDto } from '../dto/actualizar-atributo.dto';
import { CrearAtributoDto } from '../dto/crear-atributo.dto';
import { ListarAtributoQueryDto } from '../dto/listar-atributos-query.dto';
import {
  AtributoDetalleResponseDto,
  AtributoResponseDto,
} from '../dto/atributo-response.dto';
import { AtributoPresenter } from '../presenters/atributo.presenter';

@ApiTags('atributos')
@Controller('catalogo/atributos')
export class AtributoController {
  constructor(
    private readonly listarAtributo: ListarAtributoUseCase,
    private readonly obtenerAtributo: ObtenerAtributoUseCase,
    private readonly crearAtributo: CrearAtributoUseCase,
    private readonly actualizarAtributo: ActualizarAtributoUseCase,
    private readonly cambiarEstado: CambiarEstadoAtributoUseCase,
    private readonly opciones: ListarOpcionesAtributoUseCase,
  ) {}

  @Get()
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  async listar(
    @Query() query: ListarAtributoQueryDto,
  ): Promise<RespuestaPaginada<AtributoResponseDto>> {
    return presentarPaginado(
      await this.listarAtributo.execute(query),
      AtributoPresenter.resumen,
    );
  }

  /** Atributos con sus valores activos, para un select. */
  @Get('opciones')
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  listarOpciones(@Query() query: OpcionesQueryDto) {
    return this.opciones.execute(query);
  }

  @Get(':atributoId')
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  async obtener(
    @Param('atributoId', ParseIntPipe) atributoId: number,
  ): Promise<AtributoDetalleResponseDto> {
    return AtributoPresenter.detalle(
      await this.obtenerAtributo.execute({ atributoId }),
    );
  }

  @Post()
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async crear(
    @Body() dto: CrearAtributoDto,
    @Actor() actor: ActorHttp,
  ): Promise<AtributoDetalleResponseDto> {
    const { atributoId } = await this.crearAtributo.execute({
      ...dto,
      actor: origenDe(actor),
    });
    return AtributoPresenter.detalle(
      await this.obtenerAtributo.execute({ atributoId }),
    );
  }

  @Patch(':atributoId')
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async actualizar(
    @Param('atributoId', ParseIntPipe) atributoId: number,
    @Body() dto: ActualizarAtributoDto,
    @Actor() actor: ActorHttp,
  ): Promise<AtributoDetalleResponseDto> {
    await this.actualizarAtributo.execute({
      ...dto,
      atributoId,
      actor: origenDe(actor),
    });
    return AtributoPresenter.detalle(
      await this.obtenerAtributo.execute({ atributoId }),
    );
  }

  @Post(':atributoId/activar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async activar(
    @Param('atributoId', ParseIntPipe) atributoId: number,
    @Actor() actor: ActorHttp,
  ): Promise<AtributoDetalleResponseDto> {
    await this.cambiarEstado.execute({
      atributoId,
      activo: true,
      actor: origenDe(actor),
    });
    return AtributoPresenter.detalle(
      await this.obtenerAtributo.execute({ atributoId }),
    );
  }

  @Post(':atributoId/desactivar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async desactivar(
    @Param('atributoId', ParseIntPipe) atributoId: number,
    @Actor() actor: ActorHttp,
  ): Promise<AtributoDetalleResponseDto> {
    await this.cambiarEstado.execute({
      atributoId,
      activo: false,
      actor: origenDe(actor),
    });
    return AtributoPresenter.detalle(
      await this.obtenerAtributo.execute({ atributoId }),
    );
  }
}
