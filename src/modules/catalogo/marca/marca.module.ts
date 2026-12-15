import { Module } from '@nestjs/common';

import { AuditoriaModule } from 'src/modules/plataforma/auditoria/auditoria.module';

import { MarcaFacade } from './application/facade/marca.facade';
import { MARCA_QUERY } from './application/queries/marca-query.port';
import { ActualizarMarcaUseCase } from './application/use-cases/actualizar-marca.use-case';
import { CambiarEstadoMarcaUseCase } from './application/use-cases/cambiar-estado-marca.use-case';
import { ComprobarMarcaDisponiblesUseCase } from './application/use-cases/comprobar-marcas-disponibles.use-case';
import { CrearMarcaUseCase } from './application/use-cases/crear-marca.use-case';
import { ListarMarcaUseCase } from './application/use-cases/listar-marcas.use-case';
import { ListarOpcionesMarcaUseCase } from './application/use-cases/listar-opciones-marca.use-case';
import { ObtenerMarcaUseCase } from './application/use-cases/obtener-marca.use-case';
import { MARCA_REPOSITORY } from './domain/ports/marca-repository.port';
import { MarcaPrismaQuery } from './infra/prisma/marca-prisma.query';
import { MarcaPrismaRepository } from './infra/prisma/marca-prisma.repository';
import { MarcaController } from './presentation/http/marca.controller';
import { MARCA } from './public/marca.facade.port';

@Module({
  imports: [AuditoriaModule],
  controllers: [MarcaController],
  providers: [
    // Casos de uso
    ListarMarcaUseCase,
    ObtenerMarcaUseCase,
    ListarOpcionesMarcaUseCase,
    CrearMarcaUseCase,
    ActualizarMarcaUseCase,
    ComprobarMarcaDisponiblesUseCase,
    CambiarEstadoMarcaUseCase,
    // Fachada
    MarcaFacade,
    { provide: MARCA, useExisting: MarcaFacade },
    // Adaptadores
    { provide: MARCA_REPOSITORY, useClass: MarcaPrismaRepository },
    { provide: MARCA_QUERY, useClass: MarcaPrismaQuery },
  ],
  exports: [MARCA],
})
export class MarcaModule {}
