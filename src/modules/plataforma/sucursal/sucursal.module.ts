import { Module } from '@nestjs/common';

import { AuditoriaModule } from '../auditoria/auditoria.module';
import { EmpresaModule } from '../empresa/empresa.module';
import { SUCURSAL_QUERY } from './application/queries/sucursal-query.port';
import { ActualizarSucursalUseCase } from './application/use-cases/actualizar-sucursal.use-case';
import { CambiarEstadoSucursalUseCase } from './application/use-cases/cambiar-estado-sucursal.use-case';
import { CrearSucursalUseCase } from './application/use-cases/crear-sucursal.use-case';
import { ListarGeografiaUseCase } from './application/use-cases/listar-geografia.use-case';
import { ListarSucursalesUseCase } from './application/use-cases/listar-sucursales.use-case';
import { ObtenerSucursalUseCase } from './application/use-cases/obtener-sucursal.use-case';
import { SUCURSAL_REPOSITORY } from './domain/ports/sucursal-repository.port';
import { SucursalPrismaQuery } from './infra/prisma/sucursal-prisma.query';
import { SucursalPrismaRepository } from './infra/prisma/sucursal-prisma.repository';
import { GeografiaController } from './presentation/http/geografia.controller';
import { SucursalController } from './presentation/http/sucursal.controller';

/** Sucursales (establecimientos SAT) y el catálogo de geografía. */
@Module({
  imports: [EmpresaModule, AuditoriaModule],
  controllers: [SucursalController, GeografiaController],
  providers: [
    // Casos de uso
    ListarSucursalesUseCase,
    ObtenerSucursalUseCase,
    CrearSucursalUseCase,
    ActualizarSucursalUseCase,
    CambiarEstadoSucursalUseCase,
    ListarGeografiaUseCase,
    // Adaptadores
    { provide: SUCURSAL_REPOSITORY, useClass: SucursalPrismaRepository },
    { provide: SUCURSAL_QUERY, useClass: SucursalPrismaQuery },
  ],
})
export class SucursalModule {}
