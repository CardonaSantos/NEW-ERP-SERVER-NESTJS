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
import { ActualizarGrupoClienteUseCase } from '../../application/use-cases/actualizar-grupo-cliente.use-case';
import { CambiarEstadoGrupoClienteUseCase } from '../../application/use-cases/cambiar-estado-grupo-cliente.use-case';
import { CrearGrupoClienteUseCase } from '../../application/use-cases/crear-grupo-cliente.use-case';
import { ListarGrupoClienteUseCase } from '../../application/use-cases/listar-grupos-cliente.use-case';
import { ListarOpcionesGrupoClienteUseCase } from '../../application/use-cases/listar-opciones-grupo-cliente.use-case';
import { ObtenerGrupoClienteUseCase } from '../../application/use-cases/obtener-grupo-cliente.use-case';
import { ActualizarGrupoClienteDto } from '../dto/actualizar-grupo-cliente.dto';
import { CrearGrupoClienteDto } from '../dto/crear-grupo-cliente.dto';
import { ListarGrupoClienteQueryDto } from '../dto/listar-grupos-cliente-query.dto';
import { GrupoClienteResponseDto } from '../dto/grupo-cliente-response.dto';
import { GrupoClientePresenter } from '../presenters/grupo-cliente.presenter';

@ApiTags('grupos-cliente')
@Controller('catalogo/grupos-cliente')
export class GrupoClienteController {
  constructor(
    private readonly listarGrupoCliente: ListarGrupoClienteUseCase,
    private readonly obtenerGrupoCliente: ObtenerGrupoClienteUseCase,
    private readonly crearGrupoCliente: CrearGrupoClienteUseCase,
    private readonly actualizarGrupoCliente: ActualizarGrupoClienteUseCase,
    private readonly cambiarEstado: CambiarEstadoGrupoClienteUseCase,
    private readonly opciones: ListarOpcionesGrupoClienteUseCase,
  ) {}

  @Get()
  @Requiere(PERMISOS_CATALOGO.CLIENTE_VER)
  async listar(
    @Query() query: ListarGrupoClienteQueryDto,
  ): Promise<RespuestaPaginada<GrupoClienteResponseDto>> {
    return presentarPaginado(
      await this.listarGrupoCliente.execute(query),
      GrupoClientePresenter.detalle,
    );
  }

  /** Activos para un select. */
  @Get('opciones')
  @Requiere(PERMISOS_CATALOGO.CLIENTE_VER)
  listarOpciones(@Query() query: OpcionesQueryDto) {
    return this.opciones.execute(query);
  }

  @Get(':grupoClienteId')
  @Requiere(PERMISOS_CATALOGO.CLIENTE_VER)
  async obtener(
    @Param('grupoClienteId', ParseIntPipe) grupoClienteId: number,
  ): Promise<GrupoClienteResponseDto> {
    return GrupoClientePresenter.detalle(
      await this.obtenerGrupoCliente.execute({ grupoClienteId }),
    );
  }

  @Post()
  @Requiere(PERMISOS_CATALOGO.CLIENTE_GESTIONAR)
  async crear(
    @Body() dto: CrearGrupoClienteDto,
    @Actor() actor: ActorHttp,
  ): Promise<GrupoClienteResponseDto> {
    const { grupoClienteId } = await this.crearGrupoCliente.execute({
      ...dto,
      actor: origenDe(actor),
    });
    return GrupoClientePresenter.detalle(
      await this.obtenerGrupoCliente.execute({ grupoClienteId }),
    );
  }

  @Patch(':grupoClienteId')
  @Requiere(PERMISOS_CATALOGO.CLIENTE_GESTIONAR)
  async actualizar(
    @Param('grupoClienteId', ParseIntPipe) grupoClienteId: number,
    @Body() dto: ActualizarGrupoClienteDto,
    @Actor() actor: ActorHttp,
  ): Promise<GrupoClienteResponseDto> {
    await this.actualizarGrupoCliente.execute({
      ...dto,
      grupoClienteId,
      actor: origenDe(actor),
    });
    return GrupoClientePresenter.detalle(
      await this.obtenerGrupoCliente.execute({ grupoClienteId }),
    );
  }

  @Post(':grupoClienteId/activar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.CLIENTE_GESTIONAR)
  async activar(
    @Param('grupoClienteId', ParseIntPipe) grupoClienteId: number,
    @Actor() actor: ActorHttp,
  ): Promise<GrupoClienteResponseDto> {
    await this.cambiarEstado.execute({
      grupoClienteId,
      activo: true,
      actor: origenDe(actor),
    });
    return GrupoClientePresenter.detalle(
      await this.obtenerGrupoCliente.execute({ grupoClienteId }),
    );
  }

  @Post(':grupoClienteId/desactivar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.CLIENTE_GESTIONAR)
  async desactivar(
    @Param('grupoClienteId', ParseIntPipe) grupoClienteId: number,
    @Actor() actor: ActorHttp,
  ): Promise<GrupoClienteResponseDto> {
    await this.cambiarEstado.execute({
      grupoClienteId,
      activo: false,
      actor: origenDe(actor),
    });
    return GrupoClientePresenter.detalle(
      await this.obtenerGrupoCliente.execute({ grupoClienteId }),
    );
  }
}
