import { Inject, Injectable } from '@nestjs/common';

import {
  EMPRESA_REPOSITORY,
  EmpresaRepositoryPort,
} from '../../domain/ports/empresa-repository.port';
import { LimitesLicencia } from '../../public/empresa.facade.port';

@Injectable()
export class ObtenerLimitesLicenciaUseCase {
  constructor(
    @Inject(EMPRESA_REPOSITORY)
    private readonly empresas: EmpresaRepositoryPort,
  ) {}

  async execute(): Promise<LimitesLicencia> {
    return (
      (await this.empresas.limitesLicencia()) ?? {
        limiteSucursales: null,
        limiteUsuarios: null,
      }
    );
  }
}
