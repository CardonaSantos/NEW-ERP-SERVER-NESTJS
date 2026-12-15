import { Inject, Injectable } from '@nestjs/common';

import { ROL_QUERY, RolQueryPort } from '../queries/rol-query.port';
import { RolListadoItem } from '../queries/rol.read-model';

@Injectable()
export class ListarRolesUseCase {
  constructor(@Inject(ROL_QUERY) private readonly consultas: RolQueryPort) {}

  execute(): Promise<RolListadoItem[]> {
    return this.consultas.findAll();
  }
}
