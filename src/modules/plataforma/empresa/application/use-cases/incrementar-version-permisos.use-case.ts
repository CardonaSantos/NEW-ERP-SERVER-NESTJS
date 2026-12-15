import { Inject, Injectable } from '@nestjs/common';

import {
  EMPRESA_REPOSITORY,
  EmpresaRepositoryPort,
} from '../../domain/ports/empresa-repository.port';

/** Invalida la caché de permisos de la cadena de guards. */
@Injectable()
export class IncrementarVersionPermisosUseCase {
  constructor(
    @Inject(EMPRESA_REPOSITORY)
    private readonly empresas: EmpresaRepositoryPort,
  ) {}

  execute(): Promise<void> {
    return this.empresas.incrementarVersionPermisos();
  }
}
