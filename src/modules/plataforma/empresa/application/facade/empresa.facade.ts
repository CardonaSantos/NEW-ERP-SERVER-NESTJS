import { Injectable } from '@nestjs/common';

import {
  EmpresaFacadePort,
  LimitesLicencia,
} from '../../public/empresa.facade.port';
import { IncrementarVersionPermisosUseCase } from '../use-cases/incrementar-version-permisos.use-case';
import { ObtenerLimitesLicenciaUseCase } from '../use-cases/obtener-limites-licencia.use-case';

@Injectable()
export class EmpresaFacade implements EmpresaFacadePort {
  constructor(
    private readonly incrementarVersion: IncrementarVersionPermisosUseCase,
    private readonly obtenerLimites: ObtenerLimitesLicenciaUseCase,
  ) {}

  incrementarVersionPermisos(): Promise<void> {
    return this.incrementarVersion.execute();
  }

  limitesLicencia(): Promise<LimitesLicencia> {
    return this.obtenerLimites.execute();
  }
}
