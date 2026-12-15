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

import { PERMISOS_CATALOGO } from '../../../catalogo.manifest';
import { ActualizarProductoUseCase } from '../../application/use-cases/actualizar-producto.use-case';
import { CambiarEstadoProductoUseCase } from '../../application/use-cases/cambiar-estado-producto.use-case';
import { CrearProductoUseCase } from '../../application/use-cases/crear-producto.use-case';
import { ListarProductoUseCase } from '../../application/use-cases/listar-productos.use-case';
import { ListarOpcionesProductoUseCase } from '../../application/use-cases/listar-opciones-producto.use-case';
import { ObtenerProductoUseCase } from '../../application/use-cases/obtener-producto.use-case';
import { ActualizarProductoDto } from '../dto/actualizar-producto.dto';
import { CrearProductoDto } from '../dto/crear-producto.dto';
import {
  ListarProductoQueryDto,
  OpcionesProductoQueryDto,
  OpcionesVarianteQueryDto,
} from '../dto/listar-productos-query.dto';
import {
  ProductoDetalleResponseDto,
  ProductoResponseDto,
} from '../dto/producto-response.dto';
import { ProductoPresenter } from '../presenters/producto.presenter';

@ApiTags('productos')
@Controller('catalogo/productos')
export class ProductoController {
  constructor(
    private readonly listarProducto: ListarProductoUseCase,
    private readonly obtenerProducto: ObtenerProductoUseCase,
    private readonly crearProducto: CrearProductoUseCase,
    private readonly actualizarProducto: ActualizarProductoUseCase,
    private readonly cambiarEstado: CambiarEstadoProductoUseCase,
    private readonly opciones: ListarOpcionesProductoUseCase,
  ) {}

  @Get()
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  async listar(
    @Query() query: ListarProductoQueryDto,
  ): Promise<RespuestaPaginada<ProductoResponseDto>> {
    return presentarPaginado(
      await this.listarProducto.execute(query),
      ProductoPresenter.resumen,
    );
  }

  /** Productos activos para un select. */
  @Get('opciones')
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  opcionesProducto(@Query() query: OpcionesProductoQueryDto) {
    return this.opciones.productos(query);
  }

  /** Buscador de variantes (nombre, SKU o código de barras) para ventas, compras y ajustes. */
  @Get('variantes/opciones')
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  opcionesVariante(@Query() query: OpcionesVarianteQueryDto) {
    return this.opciones.variantes(query);
  }

  @Get(':productoId')
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  async obtener(
    @Param('productoId', ParseIntPipe) productoId: number,
  ): Promise<ProductoDetalleResponseDto> {
    return ProductoPresenter.detalle(
      await this.obtenerProducto.execute({ productoId }),
    );
  }

  @Post()
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_GESTIONAR)
  async crear(
    @Body() dto: CrearProductoDto,
    @Actor() actor: ActorHttp,
  ): Promise<ProductoDetalleResponseDto> {
    const { productoId } = await this.crearProducto.execute({
      ...dto,
      actor: origenDe(actor),
    });
    return ProductoPresenter.detalle(
      await this.obtenerProducto.execute({ productoId }),
    );
  }

  @Patch(':productoId')
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_GESTIONAR)
  async actualizar(
    @Param('productoId', ParseIntPipe) productoId: number,
    @Body() dto: ActualizarProductoDto,
    @Actor() actor: ActorHttp,
  ): Promise<ProductoDetalleResponseDto> {
    await this.actualizarProducto.execute({
      ...dto,
      productoId,
      actor: origenDe(actor),
    });
    return ProductoPresenter.detalle(
      await this.obtenerProducto.execute({ productoId }),
    );
  }

  @Post(':productoId/activar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_GESTIONAR)
  async activar(
    @Param('productoId', ParseIntPipe) productoId: number,
    @Actor() actor: ActorHttp,
  ): Promise<ProductoDetalleResponseDto> {
    await this.cambiarEstado.execute({
      productoId,
      activo: true,
      actor: origenDe(actor),
    });
    return ProductoPresenter.detalle(
      await this.obtenerProducto.execute({ productoId }),
    );
  }

  @Post(':productoId/desactivar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_GESTIONAR)
  async desactivar(
    @Param('productoId', ParseIntPipe) productoId: number,
    @Actor() actor: ActorHttp,
  ): Promise<ProductoDetalleResponseDto> {
    await this.cambiarEstado.execute({
      productoId,
      activo: false,
      actor: origenDe(actor),
    });
    return ProductoPresenter.detalle(
      await this.obtenerProducto.execute({ productoId }),
    );
  }
}
