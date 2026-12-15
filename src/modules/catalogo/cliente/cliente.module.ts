import { ArchivoModule } from 'src/modules/plataforma/archivo/archivo.module';
import { ReemplazarClienteArchivosUseCase } from './application/use-cases/reemplazar-archivos-cliente.use-case';
import { CLIENTE_ARCHIVO_REPOSITORY } from './domain/ports/cliente-archivo-repository.port';
import { ClienteArchivoPrismaRepository } from './infra/prisma/cliente-archivo-prisma.repository';
import { ClienteArchivoController } from './presentation/http/cliente-archivo.controller';
import { Module } from '@nestjs/common';

import { AuditoriaModule } from 'src/modules/plataforma/auditoria/auditoria.module';

import { ClienteFacade } from './application/facade/cliente.facade';
import { CLIENTE_QUERY } from './application/queries/cliente-query.port';
import { ActualizarClienteUseCase } from './application/use-cases/actualizar-cliente.use-case';
import { CambiarEstadoClienteUseCase } from './application/use-cases/cambiar-estado-cliente.use-case';
import { ComprobarClienteDisponiblesUseCase } from './application/use-cases/comprobar-clientes-disponibles.use-case';
import { CrearClienteUseCase } from './application/use-cases/crear-cliente.use-case';
import { ListarClienteUseCase } from './application/use-cases/listar-clientes.use-case';
import { ListarOpcionesClienteUseCase } from './application/use-cases/listar-opciones-cliente.use-case';
import { ObtenerClienteUseCase } from './application/use-cases/obtener-cliente.use-case';
import { CLIENTE_REPOSITORY } from './domain/ports/cliente-repository.port';
import { ClientePrismaQuery } from './infra/prisma/cliente-prisma.query';
import { ClientePrismaRepository } from './infra/prisma/cliente-prisma.repository';
import { ClienteController } from './presentation/http/cliente.controller';
import { CLIENTE } from './public/cliente.facade.port';
import { ReemplazarContactosClienteUseCase } from './application/use-cases/reemplazar-contactos-cliente.use-case';
import { CLIENTE_CONTACTO_REPOSITORY } from './domain/ports/cliente-contacto-repository.port';
import { ClienteContactoPrismaRepository } from './infra/prisma/cliente-contacto-prisma.repository';
import { ClienteContactoController } from './presentation/http/cliente-contacto.controller';
import { ReemplazarDireccionesClienteUseCase } from './application/use-cases/reemplazar-direcciones-cliente.use-case';
import { CLIENTE_DIRECCION_REPOSITORY } from './domain/ports/cliente-direccion-repository.port';
import { ClienteDireccionPrismaRepository } from './infra/prisma/cliente-direccion-prisma.repository';
import { ClienteDireccionController } from './presentation/http/cliente-direccion.controller';
import { ReemplazarDocumentosClienteUseCase } from './application/use-cases/reemplazar-documentos-cliente.use-case';
import { CLIENTE_DOCUMENTO_REPOSITORY } from './domain/ports/cliente-documento-repository.port';
import { ClienteDocumentoPrismaRepository } from './infra/prisma/cliente-documento-prisma.repository';
import { ClienteDocumentoController } from './presentation/http/cliente-documento.controller';

@Module({
  imports: [ArchivoModule, AuditoriaModule],
  controllers: [
    ClienteArchivoController,
    ClienteController,
    ClienteContactoController,
    ClienteDireccionController,
    ClienteDocumentoController,
  ],
  providers: [
    ReemplazarClienteArchivosUseCase,
    // Casos de uso
    ListarClienteUseCase,
    ObtenerClienteUseCase,
    ListarOpcionesClienteUseCase,
    CrearClienteUseCase,
    ActualizarClienteUseCase,
    ComprobarClienteDisponiblesUseCase,
    CambiarEstadoClienteUseCase,
    ReemplazarContactosClienteUseCase,
    ReemplazarDireccionesClienteUseCase,
    ReemplazarDocumentosClienteUseCase,
    // Fachada
    ClienteFacade,
    { provide: CLIENTE, useExisting: ClienteFacade },
    // Adaptadores
    {
      provide: CLIENTE_ARCHIVO_REPOSITORY,
      useClass: ClienteArchivoPrismaRepository,
    },
    {
      provide: CLIENTE_DOCUMENTO_REPOSITORY,
      useClass: ClienteDocumentoPrismaRepository,
    },
    {
      provide: CLIENTE_DIRECCION_REPOSITORY,
      useClass: ClienteDireccionPrismaRepository,
    },
    {
      provide: CLIENTE_CONTACTO_REPOSITORY,
      useClass: ClienteContactoPrismaRepository,
    },
    { provide: CLIENTE_REPOSITORY, useClass: ClientePrismaRepository },
    { provide: CLIENTE_QUERY, useClass: ClientePrismaQuery },
  ],
  exports: [CLIENTE],
})
export class ClienteModule {}
