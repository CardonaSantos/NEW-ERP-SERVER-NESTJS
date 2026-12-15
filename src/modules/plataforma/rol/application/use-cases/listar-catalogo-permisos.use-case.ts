import { Inject, Injectable } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';

import { ROL_QUERY, RolQueryPort } from '../queries/rol-query.port';
import { ModuloConPermisos } from '../queries/rol.read-model';

@Injectable()
export class ListarCatalogoPermisosUseCase {
  constructor(
    @Inject(ROL_QUERY) private readonly consultas: RolQueryPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(): Promise<ModuloConPermisos[]> {
    return this.consultas.catalogoPermisos(this.reloj.ahora());
  }
}
