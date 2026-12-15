import { Module } from '@nestjs/common';

import { AuditoriaModule } from 'src/modules/plataforma/auditoria/auditoria.module';

import { AtributoFacade } from './application/facade/atributo.facade';
import { ATRIBUTO_QUERY } from './application/queries/atributo-query.port';
import { ActualizarAtributoUseCase } from './application/use-cases/actualizar-atributo.use-case';
import { CambiarEstadoAtributoUseCase } from './application/use-cases/cambiar-estado-atributo.use-case';
import { ComprobarAtributoDisponiblesUseCase } from './application/use-cases/comprobar-atributos-disponibles.use-case';
import { CrearAtributoUseCase } from './application/use-cases/crear-atributo.use-case';
import { ListarAtributoUseCase } from './application/use-cases/listar-atributos.use-case';
import { ListarOpcionesAtributoUseCase } from './application/use-cases/listar-opciones-atributo.use-case';
import { ObtenerAtributoUseCase } from './application/use-cases/obtener-atributo.use-case';
import { ATRIBUTO_REPOSITORY } from './domain/ports/atributo-repository.port';
import { AtributoPrismaQuery } from './infra/prisma/atributo-prisma.query';
import { AtributoPrismaRepository } from './infra/prisma/atributo-prisma.repository';
import { AtributoController } from './presentation/http/atributo.controller';
import { ATRIBUTO } from './public/atributo.facade.port';
import { ReemplazarValoresAtributoUseCase } from './application/use-cases/reemplazar-valores-atributo.use-case';
import { ATRIBUTO_VALOR_REPOSITORY } from './domain/ports/atributo-valor-repository.port';
import { AtributoValorPrismaRepository } from './infra/prisma/atributo-valor-prisma.repository';
import { AtributoValorController } from './presentation/http/atributo-valor.controller';

@Module({
  imports: [AuditoriaModule],
  controllers: [AtributoController, AtributoValorController],
  providers: [
    // Casos de uso
    ListarAtributoUseCase,
    ObtenerAtributoUseCase,
    ListarOpcionesAtributoUseCase,
    CrearAtributoUseCase,
    ActualizarAtributoUseCase,
    ComprobarAtributoDisponiblesUseCase,
    CambiarEstadoAtributoUseCase,
    ReemplazarValoresAtributoUseCase,
    // Fachada
    AtributoFacade,
    { provide: ATRIBUTO, useExisting: AtributoFacade },
    // Adaptadores
    {
      provide: ATRIBUTO_VALOR_REPOSITORY,
      useClass: AtributoValorPrismaRepository,
    },
    { provide: ATRIBUTO_REPOSITORY, useClass: AtributoPrismaRepository },
    { provide: ATRIBUTO_QUERY, useClass: AtributoPrismaQuery },
  ],
  exports: [ATRIBUTO],
})
export class AtributoModule {}
