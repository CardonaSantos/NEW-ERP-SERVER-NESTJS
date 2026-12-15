import { Inject, Injectable } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';

import {
  AUTENTICACION_QUERY,
  AutenticacionQueryPort,
} from '../queries/autenticacion-query.port';
import { SesionListadoItem } from '../queries/autenticacion.read-model';

export type MiSesion = SesionListadoItem & { actual: boolean };

@Injectable()
export class ListarMisSesionesUseCase {
  constructor(
    @Inject(AUTENTICACION_QUERY)
    private readonly consultas: AutenticacionQueryPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  async execute(input: {
    usuarioId: number;
    sesionId: string;
  }): Promise<MiSesion[]> {
    const sesiones = await this.consultas.sesionesVigentes(
      input.usuarioId,
      this.reloj.ahora(),
    );
    return sesiones.map((s) => ({ ...s, actual: s.id === input.sesionId }));
  }
}
