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
import { ActualizarMarcaUseCase } from '../../application/use-cases/actualizar-marca.use-case';
import { CambiarEstadoMarcaUseCase } from '../../application/use-cases/cambiar-estado-marca.use-case';
import { CrearMarcaUseCase } from '../../application/use-cases/crear-marca.use-case';
import { ListarMarcaUseCase } from '../../application/use-cases/listar-marcas.use-case';
import { ListarOpcionesMarcaUseCase } from '../../application/use-cases/listar-opciones-marca.use-case';
import { ObtenerMarcaUseCase } from '../../application/use-cases/obtener-marca.use-case';
import { ActualizarMarcaDto } from '../dto/actualizar-marca.dto';
import { CrearMarcaDto } from '../dto/crear-marca.dto';
import { ListarMarcaQueryDto } from '../dto/listar-marcas-query.dto';
import { MarcaResponseDto } from '../dto/marca-response.dto';
import { MarcaPresenter } from '../presenters/marca.presenter';

@ApiTags('marcas')
@Controller('catalogo/marcas')
export class MarcaController {
  constructor(
    private readonly listarMarca: ListarMarcaUseCase,
    private readonly obtenerMarca: ObtenerMarcaUseCase,
    private readonly crearMarca: CrearMarcaUseCase,
    private readonly actualizarMarca: ActualizarMarcaUseCase,
    private readonly cambiarEstado: CambiarEstadoMarcaUseCase,
    private readonly opciones: ListarOpcionesMarcaUseCase,
  ) {}

  @Get()
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  async listar(
    @Query() query: ListarMarcaQueryDto,
  ): Promise<RespuestaPaginada<MarcaResponseDto>> {
    return presentarPaginado(
      await this.listarMarca.execute(query),
      MarcaPresenter.detalle,
    );
  }

  /** Activos para un select. */
  @Get('opciones')
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  listarOpciones(@Query() query: OpcionesQueryDto) {
    return this.opciones.execute(query);
  }

  @Get(':marcaId')
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  async obtener(
    @Param('marcaId', ParseIntPipe) marcaId: number,
  ): Promise<MarcaResponseDto> {
    return MarcaPresenter.detalle(await this.obtenerMarca.execute({ marcaId }));
  }

  @Post()
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async crear(
    @Body() dto: CrearMarcaDto,
    @Actor() actor: ActorHttp,
  ): Promise<MarcaResponseDto> {
    const { marcaId } = await this.crearMarca.execute({
      ...dto,
      actor: origenDe(actor),
    });
    return MarcaPresenter.detalle(await this.obtenerMarca.execute({ marcaId }));
  }

  @Patch(':marcaId')
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async actualizar(
    @Param('marcaId', ParseIntPipe) marcaId: number,
    @Body() dto: ActualizarMarcaDto,
    @Actor() actor: ActorHttp,
  ): Promise<MarcaResponseDto> {
    await this.actualizarMarca.execute({
      ...dto,
      marcaId,
      actor: origenDe(actor),
    });
    return MarcaPresenter.detalle(await this.obtenerMarca.execute({ marcaId }));
  }

  @Post(':marcaId/activar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async activar(
    @Param('marcaId', ParseIntPipe) marcaId: number,
    @Actor() actor: ActorHttp,
  ): Promise<MarcaResponseDto> {
    await this.cambiarEstado.execute({
      marcaId,
      activa: true,
      actor: origenDe(actor),
    });
    return MarcaPresenter.detalle(await this.obtenerMarca.execute({ marcaId }));
  }

  @Post(':marcaId/desactivar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async desactivar(
    @Param('marcaId', ParseIntPipe) marcaId: number,
    @Actor() actor: ActorHttp,
  ): Promise<MarcaResponseDto> {
    await this.cambiarEstado.execute({
      marcaId,
      activa: false,
      actor: origenDe(actor),
    });
    return MarcaPresenter.detalle(await this.obtenerMarca.execute({ marcaId }));
  }
}
