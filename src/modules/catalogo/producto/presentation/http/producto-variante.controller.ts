import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { Requiere } from 'src/common/autorizacion/acceso.decorators';
import {
  Actor,
  ActorHttp,
  origenDe,
} from 'src/common/autorizacion/actor.decorator';

import { PERMISOS_CATALOGO } from '../../../catalogo.manifest';
import { ActualizarVarianteUseCase } from '../../application/use-cases/actualizar-variante.use-case';
import { CambiarEstadoVarianteUseCase } from '../../application/use-cases/cambiar-estado-variante.use-case';
import { CrearVarianteUseCase } from '../../application/use-cases/crear-variante.use-case';
import { GenerarVariantesMatrizUseCase } from '../../application/use-cases/generar-variantes-matriz.use-case';
import { ObtenerProductoUseCase } from '../../application/use-cases/obtener-producto.use-case';
import { ReemplazarValoresVarianteUseCase } from '../../application/use-cases/reemplazar-valores-variante.use-case';
import {
  GenerarVariantesDto,
  GenerarVariantesResponseDto,
  ReemplazarValoresVarianteDto,
} from '../dto/configuracion-producto.dto';
import { ProductoDetalleResponseDto } from '../dto/producto-response.dto';
import { ActualizarVarianteDto, CrearVarianteDto } from '../dto/variante.dto';
import { ProductoPresenter } from '../presenters/producto.presenter';

@ApiTags('productos')
@Controller('catalogo/productos/:productoId/variantes')
export class ProductoVarianteController {
  constructor(
    private readonly obtenerProducto: ObtenerProductoUseCase,
    private readonly crearVariante: CrearVarianteUseCase,
    private readonly actualizarVariante: ActualizarVarianteUseCase,
    private readonly cambiarEstado: CambiarEstadoVarianteUseCase,
    private readonly generarMatriz: GenerarVariantesMatrizUseCase,
    private readonly reemplazarValores: ReemplazarValoresVarianteUseCase,
  ) {}

  @Post()
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_GESTIONAR)
  async crear(
    @Param('productoId', ParseIntPipe) productoId: number,
    @Body() dto: CrearVarianteDto,
    @Actor() actor: ActorHttp,
  ): Promise<ProductoDetalleResponseDto> {
    await this.crearVariante.execute({
      ...dto,
      productoId,
      actor: origenDe(actor),
    });
    return ProductoPresenter.detalle(
      await this.obtenerProducto.execute({ productoId }),
    );
  }

  /** Crea una variante por cada combinación nueva (talla × color…). */
  @Post('matriz')
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_GESTIONAR)
  async matriz(
    @Param('productoId', ParseIntPipe) productoId: number,
    @Body() dto: GenerarVariantesDto,
    @Actor() actor: ActorHttp,
  ): Promise<
    GenerarVariantesResponseDto & { producto: ProductoDetalleResponseDto }
  > {
    const r = await this.generarMatriz.execute({
      ...dto,
      productoId,
      actor: origenDe(actor),
    });
    return {
      ...r,
      producto: ProductoPresenter.detalle(
        await this.obtenerProducto.execute({ productoId }),
      ),
    };
  }

  @Put(':varianteId/valores')
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_GESTIONAR)
  async valores(
    @Param('productoId', ParseIntPipe) productoId: number,
    @Param('varianteId', ParseIntPipe) varianteId: number,
    @Body() dto: ReemplazarValoresVarianteDto,
    @Actor() actor: ActorHttp,
  ): Promise<ProductoDetalleResponseDto> {
    await this.reemplazarValores.execute({
      ...dto,
      productoId,
      varianteId,
      actor: origenDe(actor),
    });
    return ProductoPresenter.detalle(
      await this.obtenerProducto.execute({ productoId }),
    );
  }

  @Patch(':varianteId')
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_GESTIONAR)
  async actualizar(
    @Param('productoId', ParseIntPipe) productoId: number,
    @Param('varianteId', ParseIntPipe) varianteId: number,
    @Body() dto: ActualizarVarianteDto,
    @Actor() actor: ActorHttp,
  ): Promise<ProductoDetalleResponseDto> {
    await this.actualizarVariante.execute({
      ...dto,
      productoId,
      varianteId,
      actor: origenDe(actor),
    });
    return ProductoPresenter.detalle(
      await this.obtenerProducto.execute({ productoId }),
    );
  }

  @Post(':varianteId/activar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_GESTIONAR)
  async activar(
    @Param('productoId', ParseIntPipe) productoId: number,
    @Param('varianteId', ParseIntPipe) varianteId: number,
    @Actor() actor: ActorHttp,
  ): Promise<ProductoDetalleResponseDto> {
    await this.cambiarEstado.execute({
      productoId,
      varianteId,
      activa: true,
      actor: origenDe(actor),
    });
    return ProductoPresenter.detalle(
      await this.obtenerProducto.execute({ productoId }),
    );
  }

  @Post(':varianteId/desactivar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_GESTIONAR)
  async desactivar(
    @Param('productoId', ParseIntPipe) productoId: number,
    @Param('varianteId', ParseIntPipe) varianteId: number,
    @Actor() actor: ActorHttp,
  ): Promise<ProductoDetalleResponseDto> {
    await this.cambiarEstado.execute({
      productoId,
      varianteId,
      activa: false,
      actor: origenDe(actor),
    });
    return ProductoPresenter.detalle(
      await this.obtenerProducto.execute({ productoId }),
    );
  }
}
