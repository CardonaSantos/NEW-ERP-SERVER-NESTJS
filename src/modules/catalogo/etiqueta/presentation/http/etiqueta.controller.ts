import {
  Body,
  Controller,
  Delete,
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
import { ActualizarEtiquetaUseCase } from '../../application/use-cases/actualizar-etiqueta.use-case';
import { CrearEtiquetaUseCase } from '../../application/use-cases/crear-etiqueta.use-case';
import { EliminarEtiquetaUseCase } from '../../application/use-cases/eliminar-etiqueta.use-case';
import { ListarEtiquetaUseCase } from '../../application/use-cases/listar-etiquetas.use-case';
import { ListarOpcionesEtiquetaUseCase } from '../../application/use-cases/listar-opciones-etiqueta.use-case';
import { ObtenerEtiquetaUseCase } from '../../application/use-cases/obtener-etiqueta.use-case';
import { ActualizarEtiquetaDto } from '../dto/actualizar-etiqueta.dto';
import { CrearEtiquetaDto } from '../dto/crear-etiqueta.dto';
import { ListarEtiquetaQueryDto } from '../dto/listar-etiquetas-query.dto';
import { EtiquetaResponseDto } from '../dto/etiqueta-response.dto';
import { EtiquetaPresenter } from '../presenters/etiqueta.presenter';

@ApiTags('etiquetas')
@Controller('catalogo/etiquetas')
export class EtiquetaController {
  constructor(
    private readonly listarEtiqueta: ListarEtiquetaUseCase,
    private readonly obtenerEtiqueta: ObtenerEtiquetaUseCase,
    private readonly crearEtiqueta: CrearEtiquetaUseCase,
    private readonly actualizarEtiqueta: ActualizarEtiquetaUseCase,
    private readonly eliminarEtiqueta: EliminarEtiquetaUseCase,
    private readonly opciones: ListarOpcionesEtiquetaUseCase,
  ) {}

  @Get()
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  async listar(
    @Query() query: ListarEtiquetaQueryDto,
  ): Promise<RespuestaPaginada<EtiquetaResponseDto>> {
    return presentarPaginado(
      await this.listarEtiqueta.execute(query),
      EtiquetaPresenter.detalle,
    );
  }

  /** Activos para un select. */
  @Get('opciones')
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  listarOpciones(@Query() query: OpcionesQueryDto) {
    return this.opciones.execute(query);
  }

  @Get(':etiquetaId')
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  async obtener(
    @Param('etiquetaId', ParseIntPipe) etiquetaId: number,
  ): Promise<EtiquetaResponseDto> {
    return EtiquetaPresenter.detalle(
      await this.obtenerEtiqueta.execute({ etiquetaId }),
    );
  }

  @Post()
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async crear(
    @Body() dto: CrearEtiquetaDto,
    @Actor() actor: ActorHttp,
  ): Promise<EtiquetaResponseDto> {
    const { etiquetaId } = await this.crearEtiqueta.execute({
      ...dto,
      actor: origenDe(actor),
    });
    return EtiquetaPresenter.detalle(
      await this.obtenerEtiqueta.execute({ etiquetaId }),
    );
  }

  @Patch(':etiquetaId')
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async actualizar(
    @Param('etiquetaId', ParseIntPipe) etiquetaId: number,
    @Body() dto: ActualizarEtiquetaDto,
    @Actor() actor: ActorHttp,
  ): Promise<EtiquetaResponseDto> {
    await this.actualizarEtiqueta.execute({
      ...dto,
      etiquetaId,
      actor: origenDe(actor),
    });
    return EtiquetaPresenter.detalle(
      await this.obtenerEtiqueta.execute({ etiquetaId }),
    );
  }

  /** Solo si ningún producto la usa. */
  @Delete(':etiquetaId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async eliminar(
    @Param('etiquetaId', ParseIntPipe) etiquetaId: number,
    @Actor() actor: ActorHttp,
  ): Promise<void> {
    await this.eliminarEtiqueta.execute({ etiquetaId, actor: origenDe(actor) });
  }
}
