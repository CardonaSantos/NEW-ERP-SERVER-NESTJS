import { Injectable } from '@nestjs/common';

import {
  AutenticarConContrasenaInput,
  AutenticarConContrasenaResult,
  CambiarMiContrasenaInput,
  CambiarMiContrasenaResult,
  UsuarioFacadePort,
} from '../../public/usuario.facade.port';
import { AutenticarConContrasenaUseCase } from '../use-cases/autenticar-con-contrasena.use-case';
import { CambiarMiContrasenaUseCase } from '../use-cases/cambiar-mi-contrasena.use-case';

@Injectable()
export class UsuarioFacade implements UsuarioFacadePort {
  constructor(
    private readonly autenticar: AutenticarConContrasenaUseCase,
    private readonly cambiarContrasena: CambiarMiContrasenaUseCase,
  ) {}

  autenticarConContrasena(
    input: AutenticarConContrasenaInput,
  ): Promise<AutenticarConContrasenaResult> {
    return this.autenticar.execute(input);
  }

  cambiarMiContrasena(
    input: CambiarMiContrasenaInput,
  ): Promise<CambiarMiContrasenaResult> {
    return this.cambiarContrasena.execute(input);
  }
}
