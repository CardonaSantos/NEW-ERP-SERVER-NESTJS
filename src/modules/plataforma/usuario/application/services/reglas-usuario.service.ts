import { Inject, Injectable } from '@nestjs/common';

import {
  EMPRESA,
  EmpresaFacadePort,
} from 'src/modules/plataforma/empresa/public/empresa.facade.port';

import {
  AsignacionInvalidaError,
  LimiteUsuariosAlcanzadoError,
} from '../../domain/errors/usuario.errors';
import {
  USUARIO_REPOSITORY,
  UsuarioRepositoryPort,
} from '../../domain/ports/usuario-repository.port';
import { AsignacionPedida } from '../../domain/props/usuario.props';

/** Reglas con datos que comparten alta, activación y cambio de sucursales. */
@Injectable()
export class ReglasUsuarioService {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarios: UsuarioRepositoryPort,
    @Inject(EMPRESA) private readonly empresa: EmpresaFacadePort,
  ) {}

  async asegurarAsignacionesValidas(
    asignaciones: AsignacionPedida[],
  ): Promise<void> {
    const invalidas = await this.usuarios.asignacionesInvalidas(asignaciones);

    if (invalidas.sucursales.length > 0) {
      throw new AsignacionInvalidaError(
        'Una de las sucursales no existe o está inactiva.',
      );
    }
    if (invalidas.roles.length > 0) {
      throw new AsignacionInvalidaError(
        'Uno de los roles no existe o está inactivo.',
      );
    }
  }

  /** La licencia admite un usuario activo más. */
  async asegurarCupo(): Promise<void> {
    const { limiteUsuarios } = await this.empresa.limitesLicencia();
    if (limiteUsuarios === null) return;

    if ((await this.usuarios.contarActivos()) + 1 > limiteUsuarios) {
      throw new LimiteUsuariosAlcanzadoError();
    }
  }
}
