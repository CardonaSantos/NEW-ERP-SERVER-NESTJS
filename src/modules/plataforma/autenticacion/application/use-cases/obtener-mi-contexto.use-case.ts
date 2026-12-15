import { Inject, Injectable } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';

import { SesionNoEncontradaError } from '../../domain/errors/autenticacion.errors';
import {
  AUTENTICACION_QUERY,
  AutenticacionQueryPort,
} from '../queries/autenticacion-query.port';
import { MiContexto } from '../queries/autenticacion.read-model';

/**
 * Lo que la UI necesita al abrir (`/auth/me`): usuario, empresa, sucursales,
 * módulos activos y versión de permisos. Las reglas CASL las agrega el
 * controlador desde la habilidad que ya armó la cadena de guards.
 */
@Injectable()
export class ObtenerMiContextoUseCase {
  constructor(
    @Inject(AUTENTICACION_QUERY)
    private readonly consultas: AutenticacionQueryPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  async execute(input: { usuarioId: number }): Promise<MiContexto> {
    const contexto = await this.consultas.miContexto(
      input.usuarioId,
      this.reloj.ahora(),
    );
    if (!contexto) throw new SesionNoEncontradaError();
    return contexto;
  }
}
