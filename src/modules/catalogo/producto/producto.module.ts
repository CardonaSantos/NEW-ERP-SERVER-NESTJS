import { Module } from '@nestjs/common';

import { AuditoriaModule } from 'src/modules/plataforma/auditoria/auditoria.module';

import { ProductoFacade } from './application/facade/producto.facade';
import { PRODUCTO_QUERY } from './application/queries/producto-query.port';
import { ActualizarProductoUseCase } from './application/use-cases/actualizar-producto.use-case';
import { CambiarEstadoProductoUseCase } from './application/use-cases/cambiar-estado-producto.use-case';
import { ComprobarProductoDisponiblesUseCase } from './application/use-cases/comprobar-productos-disponibles.use-case';
import { CrearProductoUseCase } from './application/use-cases/crear-producto.use-case';
import { ListarProductoUseCase } from './application/use-cases/listar-productos.use-case';
import { ObtenerProductoUseCase } from './application/use-cases/obtener-producto.use-case';
import { PRODUCTO_REPOSITORY } from './domain/ports/producto-repository.port';
import { ProductoPrismaQuery } from './infra/prisma/producto-prisma.query';
import { ProductoPrismaRepository } from './infra/prisma/producto-prisma.repository';
import { ProductoController } from './presentation/http/producto.controller';
import { PRODUCTO } from './public/producto.facade.port';

@Module({
  imports: [AuditoriaModule],
  controllers: [ProductoController],
  providers: [
    // Casos de uso
    ListarProductoUseCase,
    ObtenerProductoUseCase,
    CrearProductoUseCase,
    ActualizarProductoUseCase,
    ComprobarProductoDisponiblesUseCase,
    CambiarEstadoProductoUseCase,
    // Fachada
    ProductoFacade,
    { provide: PRODUCTO, useExisting: ProductoFacade },
    // Adaptadores
    { provide: PRODUCTO_REPOSITORY, useClass: ProductoPrismaRepository },
    { provide: PRODUCTO_QUERY, useClass: ProductoPrismaQuery },
  ],
  exports: [PRODUCTO],
})
export class ProductoModule {}
