import { Module } from '@nestjs/common';

import { AuditoriaModule } from 'src/modules/plataforma/auditoria/auditoria.module';

import { GrupoClienteFacade } from './application/facade/grupo-cliente.facade';
import { GRUPO_CLIENTE_QUERY } from './application/queries/grupo-cliente-query.port';
import { ActualizarGrupoClienteUseCase } from './application/use-cases/actualizar-grupo-cliente.use-case';
import { CambiarEstadoGrupoClienteUseCase } from './application/use-cases/cambiar-estado-grupo-cliente.use-case';
import { ComprobarGrupoClienteDisponiblesUseCase } from './application/use-cases/comprobar-grupos-cliente-disponibles.use-case';
import { CrearGrupoClienteUseCase } from './application/use-cases/crear-grupo-cliente.use-case';
import { ListarGrupoClienteUseCase } from './application/use-cases/listar-grupos-cliente.use-case';
import { ListarOpcionesGrupoClienteUseCase } from './application/use-cases/listar-opciones-grupo-cliente.use-case';
import { ObtenerGrupoClienteUseCase } from './application/use-cases/obtener-grupo-cliente.use-case';
import { GRUPO_CLIENTE_REPOSITORY } from './domain/ports/grupo-cliente-repository.port';
import { GrupoClientePrismaQuery } from './infra/prisma/grupo-cliente-prisma.query';
import { GrupoClientePrismaRepository } from './infra/prisma/grupo-cliente-prisma.repository';
import { GrupoClienteController } from './presentation/http/grupo-cliente.controller';
import { GRUPO_CLIENTE } from './public/grupo-cliente.facade.port';

@Module({
  imports: [AuditoriaModule],
  controllers: [GrupoClienteController],
  providers: [
    // Casos de uso
    ListarGrupoClienteUseCase,
    ObtenerGrupoClienteUseCase,
    ListarOpcionesGrupoClienteUseCase,
    CrearGrupoClienteUseCase,
    ActualizarGrupoClienteUseCase,
    ComprobarGrupoClienteDisponiblesUseCase,
    CambiarEstadoGrupoClienteUseCase,
    // Fachada
    GrupoClienteFacade,
    { provide: GRUPO_CLIENTE, useExisting: GrupoClienteFacade },
    // Adaptadores
    {
      provide: GRUPO_CLIENTE_REPOSITORY,
      useClass: GrupoClientePrismaRepository,
    },
    { provide: GRUPO_CLIENTE_QUERY, useClass: GrupoClientePrismaQuery },
  ],
  exports: [GRUPO_CLIENTE],
})
export class GrupoClienteModule {}
