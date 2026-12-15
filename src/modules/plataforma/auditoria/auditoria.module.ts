import { Module } from '@nestjs/common';

import { AuditoriaFacade } from './application/facade/auditoria.facade';
import { AUDITORIA_QUERY } from './application/queries/auditoria-query.port';
import { ListarAuditoriaUseCase } from './application/use-cases/listar-auditoria.use-case';
import { RegistrarAuditoriaUseCase } from './application/use-cases/registrar-auditoria.use-case';
import { AUDITORIA_REPOSITORY } from './domain/ports/auditoria-repository.port';
import { AuditoriaPrismaQuery } from './infra/prisma/auditoria-prisma.query';
import { AuditoriaPrismaRepository } from './infra/prisma/auditoria-prisma.repository';
import { AuditoriaController } from './presentation/http/auditoria.controller';
import { AUDITORIA } from './public/auditoria.facade.port';

/** Bitácora de seguridad: la escriben los demás submódulos por su fachada. */
@Module({
  controllers: [AuditoriaController],
  providers: [
    // Casos de uso
    RegistrarAuditoriaUseCase,
    ListarAuditoriaUseCase,
    // Fachada
    AuditoriaFacade,
    { provide: AUDITORIA, useExisting: AuditoriaFacade },
    // Adaptadores
    { provide: AUDITORIA_REPOSITORY, useClass: AuditoriaPrismaRepository },
    { provide: AUDITORIA_QUERY, useClass: AuditoriaPrismaQuery },
  ],
  exports: [AUDITORIA],
})
export class AuditoriaModule {}
