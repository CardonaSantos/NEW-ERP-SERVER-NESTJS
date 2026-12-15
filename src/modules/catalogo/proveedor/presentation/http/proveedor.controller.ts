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
import { ActualizarProveedorUseCase } from '../../application/use-cases/actualizar-proveedor.use-case';
import { CambiarEstadoProveedorUseCase } from '../../application/use-cases/cambiar-estado-proveedor.use-case';
import { CrearProveedorUseCase } from '../../application/use-cases/crear-proveedor.use-case';
import { ListarProveedorUseCase } from '../../application/use-cases/listar-proveedores.use-case';
import { ListarOpcionesProveedorUseCase } from '../../application/use-cases/listar-opciones-proveedor.use-case';
import { ObtenerProveedorUseCase } from '../../application/use-cases/obtener-proveedor.use-case';
import { ActualizarProveedorDto } from '../dto/actualizar-proveedor.dto';
import { CrearProveedorDto } from '../dto/crear-proveedor.dto';
import { ListarProveedorQueryDto } from '../dto/listar-proveedores-query.dto';
import {
  ProveedorDetalleResponseDto,
  ProveedorResponseDto,
} from '../dto/proveedor-response.dto';
import { ProveedorPresenter } from '../presenters/proveedor.presenter';

@ApiTags('proveedores')
@Controller('catalogo/proveedores')
export class ProveedorController {
  constructor(
    private readonly listarProveedor: ListarProveedorUseCase,
    private readonly obtenerProveedor: ObtenerProveedorUseCase,
    private readonly crearProveedor: CrearProveedorUseCase,
    private readonly actualizarProveedor: ActualizarProveedorUseCase,
    private readonly cambiarEstado: CambiarEstadoProveedorUseCase,
    private readonly opciones: ListarOpcionesProveedorUseCase,
  ) {}

  @Get()
  @Requiere(PERMISOS_CATALOGO.PROVEEDOR_VER)
  async listar(
    @Query() query: ListarProveedorQueryDto,
  ): Promise<RespuestaPaginada<ProveedorResponseDto>> {
    return presentarPaginado(
      await this.listarProveedor.execute(query),
      ProveedorPresenter.resumen,
    );
  }

  /** Proveedores activos para un select. */
  @Get('opciones')
  @Requiere(PERMISOS_CATALOGO.PROVEEDOR_VER)
  listarOpciones(@Query() query: OpcionesQueryDto) {
    return this.opciones.execute(query);
  }

  @Get(':proveedorId')
  @Requiere(PERMISOS_CATALOGO.PROVEEDOR_VER)
  async obtener(
    @Param('proveedorId', ParseIntPipe) proveedorId: number,
  ): Promise<ProveedorDetalleResponseDto> {
    return ProveedorPresenter.detalle(
      await this.obtenerProveedor.execute({ proveedorId }),
    );
  }

  @Post()
  @Requiere(PERMISOS_CATALOGO.PROVEEDOR_GESTIONAR)
  async crear(
    @Body() dto: CrearProveedorDto,
    @Actor() actor: ActorHttp,
  ): Promise<ProveedorDetalleResponseDto> {
    const { proveedorId } = await this.crearProveedor.execute({
      ...dto,
      actor: origenDe(actor),
    });
    return ProveedorPresenter.detalle(
      await this.obtenerProveedor.execute({ proveedorId }),
    );
  }

  @Patch(':proveedorId')
  @Requiere(PERMISOS_CATALOGO.PROVEEDOR_GESTIONAR)
  async actualizar(
    @Param('proveedorId', ParseIntPipe) proveedorId: number,
    @Body() dto: ActualizarProveedorDto,
    @Actor() actor: ActorHttp,
  ): Promise<ProveedorDetalleResponseDto> {
    await this.actualizarProveedor.execute({
      ...dto,
      proveedorId,
      actor: origenDe(actor),
    });
    return ProveedorPresenter.detalle(
      await this.obtenerProveedor.execute({ proveedorId }),
    );
  }

  @Post(':proveedorId/activar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.PROVEEDOR_GESTIONAR)
  async activar(
    @Param('proveedorId', ParseIntPipe) proveedorId: number,
    @Actor() actor: ActorHttp,
  ): Promise<ProveedorDetalleResponseDto> {
    await this.cambiarEstado.execute({
      proveedorId,
      activo: true,
      actor: origenDe(actor),
    });
    return ProveedorPresenter.detalle(
      await this.obtenerProveedor.execute({ proveedorId }),
    );
  }

  @Post(':proveedorId/desactivar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.PROVEEDOR_GESTIONAR)
  async desactivar(
    @Param('proveedorId', ParseIntPipe) proveedorId: number,
    @Actor() actor: ActorHttp,
  ): Promise<ProveedorDetalleResponseDto> {
    await this.cambiarEstado.execute({
      proveedorId,
      activo: false,
      actor: origenDe(actor),
    });
    return ProveedorPresenter.detalle(
      await this.obtenerProveedor.execute({ proveedorId }),
    );
  }
}
