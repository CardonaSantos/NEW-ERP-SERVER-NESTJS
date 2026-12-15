import { Module } from '@nestjs/common';

import { AuditoriaModule } from 'src/modules/plataforma/auditoria/auditoria.module';

import { UnidadFacade } from './application/facade/unidad.facade';
import { UNIDAD_QUERY } from './application/queries/unidad-query.port';
import { ActualizarUnidadUseCase } from './application/use-cases/actualizar-unidad.use-case';
import { CambiarEstadoUnidadUseCase } from './application/use-cases/cambiar-estado-unidad.use-case';
import { ComprobarUnidadDisponiblesUseCase } from './application/use-cases/comprobar-unidades-disponibles.use-case';
import { CrearUnidadUseCase } from './application/use-cases/crear-unidad.use-case';
import { ListarUnidadUseCase } from './application/use-cases/listar-unidades.use-case';
import { ListarOpcionesUnidadUseCase } from './application/use-cases/listar-opciones-unidad.use-case';
import { ObtenerUnidadUseCase } from './application/use-cases/obtener-unidad.use-case';
import { UNIDAD_REPOSITORY } from './domain/ports/unidad-repository.port';
import { UnidadPrismaQuery } from './infra/prisma/unidad-prisma.query';
import { UnidadPrismaRepository } from './infra/prisma/unidad-prisma.repository';
import { UnidadController } from './presentation/http/unidad.controller';
import { UNIDAD } from './public/unidad.facade.port';

@Module({
  imports: [AuditoriaModule],
  controllers: [UnidadController],
  providers: [
    // Casos de uso
    ListarUnidadUseCase,
    ObtenerUnidadUseCase,
    ListarOpcionesUnidadUseCase,
    CrearUnidadUseCase,
    ActualizarUnidadUseCase,
    ComprobarUnidadDisponiblesUseCase,
    CambiarEstadoUnidadUseCase,
    // Fachada
    UnidadFacade,
    { provide: UNIDAD, useExisting: UnidadFacade },
    // Adaptadores
    { provide: UNIDAD_REPOSITORY, useClass: UnidadPrismaRepository },
    { provide: UNIDAD_QUERY, useClass: UnidadPrismaQuery },
  ],
  exports: [UNIDAD],
})
export class UnidadModule {}
