import { Module } from '@nestjs/common';

import { ArchivoModule } from 'src/modules/plataforma/archivo/archivo.module';
import { CambiarImagenCategoriaUseCase } from './application/use-cases/cambiar-imagen-categoria.use-case';
import { AuditoriaModule } from 'src/modules/plataforma/auditoria/auditoria.module';

import { CategoriaFacade } from './application/facade/categoria.facade';
import { CATEGORIA_QUERY } from './application/queries/categoria-query.port';
import { ActualizarCategoriaUseCase } from './application/use-cases/actualizar-categoria.use-case';
import { CambiarEstadoCategoriaUseCase } from './application/use-cases/cambiar-estado-categoria.use-case';
import { ComprobarCategoriaDisponiblesUseCase } from './application/use-cases/comprobar-categorias-disponibles.use-case';
import { CrearCategoriaUseCase } from './application/use-cases/crear-categoria.use-case';
import { ListarCategoriaUseCase } from './application/use-cases/listar-categorias.use-case';
import { ListarOpcionesCategoriaUseCase } from './application/use-cases/listar-opciones-categoria.use-case';
import { ObtenerArbolCategoriasUseCase } from './application/use-cases/obtener-arbol-categorias.use-case';
import { ObtenerCategoriaUseCase } from './application/use-cases/obtener-categoria.use-case';
import { CATEGORIA_REPOSITORY } from './domain/ports/categoria-repository.port';
import { CategoriaPrismaQuery } from './infra/prisma/categoria-prisma.query';
import { CategoriaPrismaRepository } from './infra/prisma/categoria-prisma.repository';
import { CategoriaController } from './presentation/http/categoria.controller';
import { CATEGORIA } from './public/categoria.facade.port';

@Module({
  imports: [ArchivoModule, AuditoriaModule],
  controllers: [CategoriaController],
  providers: [
    // Casos de uso
    ListarCategoriaUseCase,
    ObtenerCategoriaUseCase,
    CambiarImagenCategoriaUseCase,
    ObtenerArbolCategoriasUseCase,
    ListarOpcionesCategoriaUseCase,
    CrearCategoriaUseCase,
    ActualizarCategoriaUseCase,
    ComprobarCategoriaDisponiblesUseCase,
    CambiarEstadoCategoriaUseCase,
    // Fachada
    CategoriaFacade,
    { provide: CATEGORIA, useExisting: CategoriaFacade },
    // Adaptadores
    { provide: CATEGORIA_REPOSITORY, useClass: CategoriaPrismaRepository },
    { provide: CATEGORIA_QUERY, useClass: CategoriaPrismaQuery },
  ],
  exports: [CATEGORIA],
})
export class CategoriaModule {}
