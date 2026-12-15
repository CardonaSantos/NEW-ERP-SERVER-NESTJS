import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseBoolPipe,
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

import { OpcionesQueryDto } from '../../../opciones-query.dto';
import { PERMISOS_CATALOGO } from '../../../catalogo.manifest';
import { CambiarImagenCategoriaUseCase } from '../../application/use-cases/cambiar-imagen-categoria.use-case';
import { CambiarImagenCategoriaDto } from '../dto/cambiar-imagen-categoria.dto';
import { ActualizarCategoriaUseCase } from '../../application/use-cases/actualizar-categoria.use-case';
import { CambiarEstadoCategoriaUseCase } from '../../application/use-cases/cambiar-estado-categoria.use-case';
import { CrearCategoriaUseCase } from '../../application/use-cases/crear-categoria.use-case';
import { ListarCategoriaUseCase } from '../../application/use-cases/listar-categorias.use-case';
import { ListarOpcionesCategoriaUseCase } from '../../application/use-cases/listar-opciones-categoria.use-case';
import { ObtenerArbolCategoriasUseCase } from '../../application/use-cases/obtener-arbol-categorias.use-case';
import { ObtenerCategoriaUseCase } from '../../application/use-cases/obtener-categoria.use-case';
import { ActualizarCategoriaDto } from '../dto/actualizar-categoria.dto';
import { CrearCategoriaDto } from '../dto/crear-categoria.dto';
import { ListarCategoriaQueryDto } from '../dto/listar-categorias-query.dto';
import {
  CategoriaNodoResponseDto,
  CategoriaResponseDto,
} from '../dto/categoria-response.dto';
import { CategoriaPresenter } from '../presenters/categoria.presenter';

@ApiTags('categorias')
@Controller('catalogo/categorias')
export class CategoriaController {
  constructor(
    private readonly listarCategoria: ListarCategoriaUseCase,
    private readonly obtenerCategoria: ObtenerCategoriaUseCase,
    private readonly cambiarImagen: CambiarImagenCategoriaUseCase,
    private readonly crearCategoria: CrearCategoriaUseCase,
    private readonly actualizarCategoria: ActualizarCategoriaUseCase,
    private readonly cambiarEstado: CambiarEstadoCategoriaUseCase,
    private readonly obtenerArbol: ObtenerArbolCategoriasUseCase,
    private readonly opciones: ListarOpcionesCategoriaUseCase,
  ) {}

  @Get()
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  async listar(
    @Query() query: ListarCategoriaQueryDto,
  ): Promise<RespuestaPaginada<CategoriaResponseDto>> {
    return presentarPaginado(
      await this.listarCategoria.execute(query),
      CategoriaPresenter.detalle,
    );
  }

  /** Categorías activas para un select, con su ruta completa. */
  @Get('opciones')
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  listarOpciones(@Query() query: OpcionesQueryDto) {
    return this.opciones.execute(query);
  }

  /** Todas las categorías anidadas, para el selector. */
  @Get('arbol')
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  async arbol(
    @Query('soloActivas', new ParseBoolPipe({ optional: true }))
    soloActivas?: boolean,
  ): Promise<CategoriaNodoResponseDto[]> {
    const raices = await this.obtenerArbol.execute({ soloActivas });
    return raices.map((n) => CategoriaPresenter.nodo(n));
  }

  @Get(':categoriaId')
  @Requiere(PERMISOS_CATALOGO.PRODUCTO_VER)
  async obtener(
    @Param('categoriaId', ParseIntPipe) categoriaId: number,
  ): Promise<CategoriaResponseDto> {
    return CategoriaPresenter.detalle(
      await this.obtenerCategoria.execute({ categoriaId }),
    );
  }

  @Post()
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async crear(
    @Body() dto: CrearCategoriaDto,
    @Actor() actor: ActorHttp,
  ): Promise<CategoriaResponseDto> {
    const { categoriaId } = await this.crearCategoria.execute({
      ...dto,
      actor: origenDe(actor),
    });
    return CategoriaPresenter.detalle(
      await this.obtenerCategoria.execute({ categoriaId }),
    );
  }

  @Put(':categoriaId/imagen')
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async imagen(
    @Param('categoriaId', ParseIntPipe) categoriaId: number,
    @Body() dto: CambiarImagenCategoriaDto,
    @Actor() actor: ActorHttp,
  ): Promise<CategoriaResponseDto> {
    await this.cambiarImagen.execute({
      categoriaId,
      archivoId: dto.archivoId,
      actor: origenDe(actor),
    });
    return CategoriaPresenter.detalle(
      await this.obtenerCategoria.execute({ categoriaId }),
    );
  }

  @Patch(':categoriaId')
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async actualizar(
    @Param('categoriaId', ParseIntPipe) categoriaId: number,
    @Body() dto: ActualizarCategoriaDto,
    @Actor() actor: ActorHttp,
  ): Promise<CategoriaResponseDto> {
    await this.actualizarCategoria.execute({
      ...dto,
      categoriaId,
      actor: origenDe(actor),
    });
    return CategoriaPresenter.detalle(
      await this.obtenerCategoria.execute({ categoriaId }),
    );
  }

  @Post(':categoriaId/activar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async activar(
    @Param('categoriaId', ParseIntPipe) categoriaId: number,
    @Actor() actor: ActorHttp,
  ): Promise<CategoriaResponseDto> {
    await this.cambiarEstado.execute({
      categoriaId,
      activa: true,
      actor: origenDe(actor),
    });
    return CategoriaPresenter.detalle(
      await this.obtenerCategoria.execute({ categoriaId }),
    );
  }

  @Post(':categoriaId/desactivar')
  @HttpCode(HttpStatus.OK)
  @Requiere(PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR)
  async desactivar(
    @Param('categoriaId', ParseIntPipe) categoriaId: number,
    @Actor() actor: ActorHttp,
  ): Promise<CategoriaResponseDto> {
    await this.cambiarEstado.execute({
      categoriaId,
      activa: false,
      actor: origenDe(actor),
    });
    return CategoriaPresenter.detalle(
      await this.obtenerCategoria.execute({ categoriaId }),
    );
  }
}
