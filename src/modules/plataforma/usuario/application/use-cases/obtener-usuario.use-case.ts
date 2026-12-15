import { Inject, Injectable } from '@nestjs/common';

import { UsuarioNoEncontradoError } from '../../domain/errors/usuario.errors';
import { USUARIO_QUERY, UsuarioQueryPort } from '../queries/usuario-query.port';
import { UsuarioDetalle } from '../queries/usuario.read-model';

@Injectable()
export class ObtenerUsuarioUseCase {
  constructor(
    @Inject(USUARIO_QUERY) private readonly consultas: UsuarioQueryPort,
  ) {}

  async execute(input: { usuarioId: number }): Promise<UsuarioDetalle> {
    const usuario = await this.consultas.findDetail(input.usuarioId);
    if (!usuario) throw new UsuarioNoEncontradoError();
    return usuario;
  }
}
