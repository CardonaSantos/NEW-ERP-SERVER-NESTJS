import { Inject, Injectable } from '@nestjs/common';

import { RolNoEncontradoError } from '../../domain/errors/rol.errors';
import { ROL_QUERY, RolQueryPort } from '../queries/rol-query.port';
import { RolDetalle } from '../queries/rol.read-model';

@Injectable()
export class ObtenerRolUseCase {
  constructor(@Inject(ROL_QUERY) private readonly consultas: RolQueryPort) {}

  async execute(input: { rolId: number }): Promise<RolDetalle> {
    const rol = await this.consultas.findDetail(input.rolId);
    if (!rol) throw new RolNoEncontradoError();
    return rol;
  }
}
