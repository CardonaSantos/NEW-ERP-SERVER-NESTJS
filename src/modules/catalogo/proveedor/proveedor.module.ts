import { ArchivoModule } from 'src/modules/plataforma/archivo/archivo.module';
import { ReemplazarProveedorArchivosUseCase } from './application/use-cases/reemplazar-archivos-proveedor.use-case';
import { PROVEEDOR_ARCHIVO_REPOSITORY } from './domain/ports/proveedor-archivo-repository.port';
import { ProveedorArchivoPrismaRepository } from './infra/prisma/proveedor-archivo-prisma.repository';
import { ProveedorArchivoController } from './presentation/http/proveedor-archivo.controller';
import { Module } from '@nestjs/common';

import { AuditoriaModule } from 'src/modules/plataforma/auditoria/auditoria.module';

import { ProveedorFacade } from './application/facade/proveedor.facade';
import { PROVEEDOR_QUERY } from './application/queries/proveedor-query.port';
import { ActualizarProveedorUseCase } from './application/use-cases/actualizar-proveedor.use-case';
import { CambiarEstadoProveedorUseCase } from './application/use-cases/cambiar-estado-proveedor.use-case';
import { ComprobarProveedorDisponiblesUseCase } from './application/use-cases/comprobar-proveedores-disponibles.use-case';
import { CrearProveedorUseCase } from './application/use-cases/crear-proveedor.use-case';
import { ListarProveedorUseCase } from './application/use-cases/listar-proveedores.use-case';
import { ListarOpcionesProveedorUseCase } from './application/use-cases/listar-opciones-proveedor.use-case';
import { ObtenerProveedorUseCase } from './application/use-cases/obtener-proveedor.use-case';
import { PROVEEDOR_REPOSITORY } from './domain/ports/proveedor-repository.port';
import { ProveedorPrismaQuery } from './infra/prisma/proveedor-prisma.query';
import { ProveedorPrismaRepository } from './infra/prisma/proveedor-prisma.repository';
import { ProveedorController } from './presentation/http/proveedor.controller';
import { PROVEEDOR } from './public/proveedor.facade.port';
import { ReemplazarContactosProveedorUseCase } from './application/use-cases/reemplazar-contactos-proveedor.use-case';
import { PROVEEDOR_CONTACTO_REPOSITORY } from './domain/ports/proveedor-contacto-repository.port';
import { ProveedorContactoPrismaRepository } from './infra/prisma/proveedor-contacto-prisma.repository';
import { ProveedorContactoController } from './presentation/http/proveedor-contacto.controller';
import { ReemplazarCuentasProveedorUseCase } from './application/use-cases/reemplazar-cuentas-proveedor.use-case';
import { PROVEEDOR_CUENTA_REPOSITORY } from './domain/ports/proveedor-cuenta-repository.port';
import { ProveedorCuentaPrismaRepository } from './infra/prisma/proveedor-cuenta-prisma.repository';
import { ProveedorCuentaController } from './presentation/http/proveedor-cuenta.controller';

import { ReemplazarVariantesProveedorUseCase } from './application/use-cases/reemplazar-variantes-proveedor.use-case';
import { PROVEEDOR_VARIANTE_REPOSITORY } from './domain/ports/proveedor-variante-repository.port';
import { ProveedorVariantePrismaRepository } from './infra/prisma/proveedor-variante-prisma.repository';
import { ProveedorVarianteController } from './presentation/http/proveedor-variante.controller';

@Module({
  imports: [ArchivoModule, AuditoriaModule],
  controllers: [
    ProveedorArchivoController,
    ProveedorController,
    ProveedorContactoController,
    ProveedorCuentaController,
    ProveedorVarianteController,
  ],
  providers: [
    ReemplazarProveedorArchivosUseCase,
    // Casos de uso
    ListarProveedorUseCase,
    ObtenerProveedorUseCase,
    ListarOpcionesProveedorUseCase,
    CrearProveedorUseCase,
    ActualizarProveedorUseCase,
    ComprobarProveedorDisponiblesUseCase,
    CambiarEstadoProveedorUseCase,
    ReemplazarContactosProveedorUseCase,
    ReemplazarCuentasProveedorUseCase,
    ReemplazarVariantesProveedorUseCase,
    {
      provide: PROVEEDOR_VARIANTE_REPOSITORY,
      useClass: ProveedorVariantePrismaRepository,
    },
    // Fachada
    ProveedorFacade,
    { provide: PROVEEDOR, useExisting: ProveedorFacade },
    // Adaptadores
    {
      provide: PROVEEDOR_ARCHIVO_REPOSITORY,
      useClass: ProveedorArchivoPrismaRepository,
    },
    {
      provide: PROVEEDOR_CUENTA_REPOSITORY,
      useClass: ProveedorCuentaPrismaRepository,
    },
    {
      provide: PROVEEDOR_CONTACTO_REPOSITORY,
      useClass: ProveedorContactoPrismaRepository,
    },
    { provide: PROVEEDOR_REPOSITORY, useClass: ProveedorPrismaRepository },
    { provide: PROVEEDOR_QUERY, useClass: ProveedorPrismaQuery },
  ],
  exports: [PROVEEDOR],
})
export class ProveedorModule {}
