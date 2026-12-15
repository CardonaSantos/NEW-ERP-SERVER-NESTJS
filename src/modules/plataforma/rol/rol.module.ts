import { Module } from '@nestjs/common';

import { AuditoriaModule } from '../auditoria/auditoria.module';
import { EmpresaModule } from '../empresa/empresa.module';
import { ROL_QUERY } from './application/queries/rol-query.port';
import { PermisosAsignablesService } from './application/services/permisos-asignables.service';
import { ActualizarRolUseCase } from './application/use-cases/actualizar-rol.use-case';
import { CambiarPermisosRolUseCase } from './application/use-cases/cambiar-permisos-rol.use-case';
import { CrearRolUseCase } from './application/use-cases/crear-rol.use-case';
import { EliminarRolUseCase } from './application/use-cases/eliminar-rol.use-case';
import { ListarCatalogoPermisosUseCase } from './application/use-cases/listar-catalogo-permisos.use-case';
import { ListarRolesUseCase } from './application/use-cases/listar-roles.use-case';
import { ObtenerRolUseCase } from './application/use-cases/obtener-rol.use-case';
import { ROL_REPOSITORY } from './domain/ports/rol-repository.port';
import { RolPrismaQuery } from './infra/prisma/rol-prisma.query';
import { RolPrismaRepository } from './infra/prisma/rol-prisma.repository';
import { PermisoController } from './presentation/http/permiso.controller';
import { RolController } from './presentation/http/rol.controller';

/** Roles editables y su matriz de permisos. */
@Module({
  imports: [EmpresaModule, AuditoriaModule],
  controllers: [RolController, PermisoController],
  providers: [
    // Casos de uso
    ListarRolesUseCase,
    ObtenerRolUseCase,
    CrearRolUseCase,
    ActualizarRolUseCase,
    CambiarPermisosRolUseCase,
    EliminarRolUseCase,
    ListarCatalogoPermisosUseCase,
    // Services
    PermisosAsignablesService,
    // Adaptadores
    { provide: ROL_REPOSITORY, useClass: RolPrismaRepository },
    { provide: ROL_QUERY, useClass: RolPrismaQuery },
  ],
})
export class RolModule {}
