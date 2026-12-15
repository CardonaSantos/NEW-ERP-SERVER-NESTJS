import { Module } from '@nestjs/common';

import { AuditoriaModule } from 'src/modules/plataforma/auditoria/auditoria.module';

import { EtiquetaFacade } from './application/facade/etiqueta.facade';
import { ETIQUETA_QUERY } from './application/queries/etiqueta-query.port';
import { ActualizarEtiquetaUseCase } from './application/use-cases/actualizar-etiqueta.use-case';
import { ComprobarEtiquetaDisponiblesUseCase } from './application/use-cases/comprobar-etiquetas-disponibles.use-case';
import { CrearEtiquetaUseCase } from './application/use-cases/crear-etiqueta.use-case';
import { EliminarEtiquetaUseCase } from './application/use-cases/eliminar-etiqueta.use-case';
import { ListarEtiquetaUseCase } from './application/use-cases/listar-etiquetas.use-case';
import { ListarOpcionesEtiquetaUseCase } from './application/use-cases/listar-opciones-etiqueta.use-case';
import { ObtenerEtiquetaUseCase } from './application/use-cases/obtener-etiqueta.use-case';
import { ETIQUETA_REPOSITORY } from './domain/ports/etiqueta-repository.port';
import { EtiquetaPrismaQuery } from './infra/prisma/etiqueta-prisma.query';
import { EtiquetaPrismaRepository } from './infra/prisma/etiqueta-prisma.repository';
import { EtiquetaController } from './presentation/http/etiqueta.controller';
import { ETIQUETA } from './public/etiqueta.facade.port';

@Module({
  imports: [AuditoriaModule],
  controllers: [EtiquetaController],
  providers: [
    // Casos de uso
    ListarEtiquetaUseCase,
    ObtenerEtiquetaUseCase,
    ListarOpcionesEtiquetaUseCase,
    CrearEtiquetaUseCase,
    ActualizarEtiquetaUseCase,
    ComprobarEtiquetaDisponiblesUseCase,
    EliminarEtiquetaUseCase,
    // Fachada
    EtiquetaFacade,
    { provide: ETIQUETA, useExisting: EtiquetaFacade },
    // Adaptadores
    { provide: ETIQUETA_REPOSITORY, useClass: EtiquetaPrismaRepository },
    { provide: ETIQUETA_QUERY, useClass: EtiquetaPrismaQuery },
  ],
  exports: [ETIQUETA],
})
export class EtiquetaModule {}
