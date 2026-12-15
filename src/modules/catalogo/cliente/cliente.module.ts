import { Module } from '@nestjs/common';

import { AuditoriaModule } from 'src/modules/plataforma/auditoria/auditoria.module';

import { ClienteFacade } from './application/facade/cliente.facade';
import { CLIENTE_QUERY } from './application/queries/cliente-query.port';
import { ActualizarClienteUseCase } from './application/use-cases/actualizar-cliente.use-case';
import { CambiarEstadoClienteUseCase } from './application/use-cases/cambiar-estado-cliente.use-case';
import { ComprobarClienteDisponiblesUseCase } from './application/use-cases/comprobar-clientes-disponibles.use-case';
import { CrearClienteUseCase } from './application/use-cases/crear-cliente.use-case';
import { ListarClienteUseCase } from './application/use-cases/listar-clientes.use-case';
import { ObtenerClienteUseCase } from './application/use-cases/obtener-cliente.use-case';
import { CLIENTE_REPOSITORY } from './domain/ports/cliente-repository.port';
import { ClientePrismaQuery } from './infra/prisma/cliente-prisma.query';
import { ClientePrismaRepository } from './infra/prisma/cliente-prisma.repository';
import { ClienteController } from './presentation/http/cliente.controller';
import { CLIENTE } from './public/cliente.facade.port';

@Module({
  imports: [AuditoriaModule],
  controllers: [ClienteController],
  providers: [
    // Casos de uso
    ListarClienteUseCase,
    ObtenerClienteUseCase,
    CrearClienteUseCase,
    ActualizarClienteUseCase,
    ComprobarClienteDisponiblesUseCase,
    CambiarEstadoClienteUseCase,
    // Fachada
    ClienteFacade,
    { provide: CLIENTE, useExisting: ClienteFacade },
    // Adaptadores
    { provide: CLIENTE_REPOSITORY, useClass: ClientePrismaRepository },
    { provide: CLIENTE_QUERY, useClass: ClientePrismaQuery },
  ],
  exports: [CLIENTE],
})
export class ClienteModule {}
