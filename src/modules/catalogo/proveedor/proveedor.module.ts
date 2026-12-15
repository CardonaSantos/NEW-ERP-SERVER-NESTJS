import { Module } from '@nestjs/common';

import { AuditoriaModule } from 'src/modules/plataforma/auditoria/auditoria.module';

import { ProveedorFacade } from './application/facade/proveedor.facade';
import { PROVEEDOR_QUERY } from './application/queries/proveedor-query.port';
import { ActualizarProveedorUseCase } from './application/use-cases/actualizar-proveedor.use-case';
import { CambiarEstadoProveedorUseCase } from './application/use-cases/cambiar-estado-proveedor.use-case';
import { ComprobarProveedorDisponiblesUseCase } from './application/use-cases/comprobar-proveedores-disponibles.use-case';
import { CrearProveedorUseCase } from './application/use-cases/crear-proveedor.use-case';
import { ListarProveedorUseCase } from './application/use-cases/listar-proveedores.use-case';
import { ObtenerProveedorUseCase } from './application/use-cases/obtener-proveedor.use-case';
import { PROVEEDOR_REPOSITORY } from './domain/ports/proveedor-repository.port';
import { ProveedorPrismaQuery } from './infra/prisma/proveedor-prisma.query';
import { ProveedorPrismaRepository } from './infra/prisma/proveedor-prisma.repository';
import { ProveedorController } from './presentation/http/proveedor.controller';
import { PROVEEDOR } from './public/proveedor.facade.port';

@Module({
  imports: [AuditoriaModule],
  controllers: [ProveedorController],
  providers: [
    // Casos de uso
    ListarProveedorUseCase,
    ObtenerProveedorUseCase,
    CrearProveedorUseCase,
    ActualizarProveedorUseCase,
    ComprobarProveedorDisponiblesUseCase,
    CambiarEstadoProveedorUseCase,
    // Fachada
    ProveedorFacade,
    { provide: PROVEEDOR, useExisting: ProveedorFacade },
    // Adaptadores
    { provide: PROVEEDOR_REPOSITORY, useClass: ProveedorPrismaRepository },
    { provide: PROVEEDOR_QUERY, useClass: ProveedorPrismaQuery },
  ],
  exports: [PROVEEDOR],
})
export class ProveedorModule {}
