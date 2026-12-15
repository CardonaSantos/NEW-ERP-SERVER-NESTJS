import { Module } from '@nestjs/common';

import { AuditoriaModule } from '../auditoria/auditoria.module';
import { EmpresaFacade } from './application/facade/empresa.facade';
import { EMPRESA_QUERY } from './application/queries/empresa-query.port';
import { ActualizarEmpresaUseCase } from './application/use-cases/actualizar-empresa.use-case';
import { IncrementarVersionPermisosUseCase } from './application/use-cases/incrementar-version-permisos.use-case';
import { ListarCatalogosFiscalesUseCase } from './application/use-cases/listar-catalogos-fiscales.use-case';
import { ObtenerEmpresaUseCase } from './application/use-cases/obtener-empresa.use-case';
import { ObtenerLimitesLicenciaUseCase } from './application/use-cases/obtener-limites-licencia.use-case';
import { EMPRESA_REPOSITORY } from './domain/ports/empresa-repository.port';
import { EmpresaPrismaQuery } from './infra/prisma/empresa-prisma.query';
import { EmpresaPrismaRepository } from './infra/prisma/empresa-prisma.repository';
import { EmpresaController } from './presentation/http/empresa.controller';
import { EMPRESA } from './public/empresa.facade.port';

/** Datos fiscales de la empresa (una fila) y su versión de permisos. */
@Module({
  imports: [AuditoriaModule],
  controllers: [EmpresaController],
  providers: [
    // Casos de uso
    ObtenerEmpresaUseCase,
    ActualizarEmpresaUseCase,
    ListarCatalogosFiscalesUseCase,
    IncrementarVersionPermisosUseCase,
    ObtenerLimitesLicenciaUseCase,
    // Fachada
    EmpresaFacade,
    { provide: EMPRESA, useExisting: EmpresaFacade },
    // Adaptadores
    { provide: EMPRESA_REPOSITORY, useClass: EmpresaPrismaRepository },
    { provide: EMPRESA_QUERY, useClass: EmpresaPrismaQuery },
  ],
  exports: [EMPRESA],
})
export class EmpresaModule {}
