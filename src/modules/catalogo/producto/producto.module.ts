import { Module } from '@nestjs/common';

import { ArchivoModule } from 'src/modules/plataforma/archivo/archivo.module';
import { AuditoriaModule } from 'src/modules/plataforma/auditoria/auditoria.module';

import { CategoriaModule } from '../categoria/categoria.module';
import { MarcaModule } from '../marca/marca.module';
import { UnidadModule } from '../unidad/unidad.module';

import { ProductoFacade } from './application/facade/producto.facade';
import { PRODUCTO_QUERY } from './application/queries/producto-query.port';
import { ActualizarProductoUseCase } from './application/use-cases/actualizar-producto.use-case';
import { CambiarEstadoProductoUseCase } from './application/use-cases/cambiar-estado-producto.use-case';
import { ComprobarProductoDisponiblesUseCase } from './application/use-cases/comprobar-productos-disponibles.use-case';
import { ActualizarVarianteUseCase } from './application/use-cases/actualizar-variante.use-case';
import { CambiarEstadoVarianteUseCase } from './application/use-cases/cambiar-estado-variante.use-case';
import { CrearVarianteUseCase } from './application/use-cases/crear-variante.use-case';
import { CrearProductoUseCase } from './application/use-cases/crear-producto.use-case';
import { ListarProductoUseCase } from './application/use-cases/listar-productos.use-case';
import { DuplicarProductoUseCase } from './application/use-cases/duplicar-producto.use-case';
import { GenerarVariantesMatrizUseCase } from './application/use-cases/generar-variantes-matriz.use-case';
import { ReemplazarAtributosProductoUseCase } from './application/use-cases/reemplazar-atributos-producto.use-case';
import { ReemplazarComponentesProductoUseCase } from './application/use-cases/reemplazar-componentes-producto.use-case';
import { ReemplazarImagenesProductoUseCase } from './application/use-cases/reemplazar-imagenes-producto.use-case';
import { ReemplazarEtiquetasProductoUseCase } from './application/use-cases/reemplazar-etiquetas-producto.use-case';
import { ReemplazarUnidadesProductoUseCase } from './application/use-cases/reemplazar-unidades-producto.use-case';
import { ReemplazarValoresVarianteUseCase } from './application/use-cases/reemplazar-valores-variante.use-case';
import { ListarOpcionesProductoUseCase } from './application/use-cases/listar-opciones-producto.use-case';
import { ObtenerProductoUseCase } from './application/use-cases/obtener-producto.use-case';
import { PRODUCTO_CONFIGURACION_REPOSITORY } from './domain/ports/producto-configuracion-repository.port';
import { PRODUCTO_REPOSITORY } from './domain/ports/producto-repository.port';
import { PRODUCTO_VARIANTE_REPOSITORY } from './domain/ports/producto-variante-repository.port';
import { ProductoPrismaQuery } from './infra/prisma/producto-prisma.query';
import { ProductoConfiguracionPrismaRepository } from './infra/prisma/producto-configuracion-prisma.repository';
import { ProductoVariantePrismaRepository } from './infra/prisma/producto-variante-prisma.repository';
import { ProductoPrismaRepository } from './infra/prisma/producto-prisma.repository';
import { ProductoController } from './presentation/http/producto.controller';
import { ProductoVarianteController } from './presentation/http/producto-variante.controller';
import { PRODUCTO } from './public/producto.facade.port';

@Module({
  imports: [
    ArchivoModule,
    AuditoriaModule,
    CategoriaModule,
    MarcaModule,
    UnidadModule,
  ],
  controllers: [ProductoController, ProductoVarianteController],
  providers: [
    // Casos de uso
    ListarProductoUseCase,
    ObtenerProductoUseCase,
    ListarOpcionesProductoUseCase,
    DuplicarProductoUseCase,
    GenerarVariantesMatrizUseCase,
    ReemplazarAtributosProductoUseCase,
    ReemplazarComponentesProductoUseCase,
    ReemplazarEtiquetasProductoUseCase,
    ReemplazarImagenesProductoUseCase,
    ReemplazarUnidadesProductoUseCase,
    ReemplazarValoresVarianteUseCase,
    CrearProductoUseCase,
    ActualizarProductoUseCase,
    ComprobarProductoDisponiblesUseCase,
    CambiarEstadoProductoUseCase,
    CrearVarianteUseCase,
    ActualizarVarianteUseCase,
    CambiarEstadoVarianteUseCase,
    // Fachada
    ProductoFacade,
    { provide: PRODUCTO, useExisting: ProductoFacade },
    // Adaptadores
    { provide: PRODUCTO_REPOSITORY, useClass: ProductoPrismaRepository },
    {
      provide: PRODUCTO_VARIANTE_REPOSITORY,
      useClass: ProductoVariantePrismaRepository,
    },
    {
      provide: PRODUCTO_CONFIGURACION_REPOSITORY,
      useClass: ProductoConfiguracionPrismaRepository,
    },
    { provide: PRODUCTO_QUERY, useClass: ProductoPrismaQuery },
  ],
  exports: [PRODUCTO],
})
export class ProductoModule {}
