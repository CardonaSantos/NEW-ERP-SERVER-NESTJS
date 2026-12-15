import { Inject, Injectable } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';

import { UsuarioInvalidoError } from '../../domain/errors/usuario.errors';
import { normalizarCorreo } from '../../domain/policies/datos-usuario.policy';
import {
  USUARIO_REPOSITORY,
  UsuarioRepositoryPort,
} from '../../domain/ports/usuario-repository.port';
import {
  AutenticarConContrasenaInput,
  AutenticarConContrasenaResult,
} from '../../public/usuario.facade.port';
import {
  HASH_CONTRASENA,
  HashContrasenaPort,
} from '../ports/hash-contrasena.port';

/**
 * Verifica correo y contraseña sin revelar cuál falló: un correo que no
 * existe gasta el mismo tiempo que uno con la contraseña equivocada.
 */
@Injectable()
export class AutenticarConContrasenaUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarios: UsuarioRepositoryPort,
    @Inject(HASH_CONTRASENA) private readonly hash: HashContrasenaPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  async execute(
    input: AutenticarConContrasenaInput,
  ): Promise<AutenticarConContrasenaResult> {
    let correo: string;
    try {
      correo = normalizarCorreo(input.correo);
    } catch (error) {
      if (!(error instanceof UsuarioInvalidoError)) throw error;
      await this.hash.verificarFicticio(input.contrasena);
      return {
        aceptado: false,
        motivo: 'CREDENCIALES_INVALIDAS',
        usuarioId: null,
      };
    }

    const usuario = await this.usuarios.findByCorreo(correo);

    if (!usuario || !usuario.contrasenaHash) {
      await this.hash.verificarFicticio(input.contrasena);
      return usuario
        ? { aceptado: false, motivo: 'SIN_CONTRASENA', usuarioId: usuario.id }
        : {
            aceptado: false,
            motivo: 'CREDENCIALES_INVALIDAS',
            usuarioId: null,
          };
    }

    const valida = await this.hash.verificar(
      input.contrasena,
      usuario.contrasenaHash,
    );
    if (!valida) {
      return {
        aceptado: false,
        motivo: 'CREDENCIALES_INVALIDAS',
        usuarioId: usuario.id,
      };
    }

    // Solo con la contraseña correcta se dice que la cuenta está inactiva.
    if (!usuario.puedeEntrar) {
      return {
        aceptado: false,
        motivo: 'USUARIO_INACTIVO',
        usuarioId: usuario.id,
      };
    }

    usuario.registrarIngreso(this.reloj.ahora());
    if (this.hash.necesitaRecodificar(usuario.contrasenaHash)) {
      usuario.recodificarContrasena(await this.hash.hash(input.contrasena));
    }
    await this.usuarios.guardarIngreso(usuario);

    return {
      aceptado: true,
      usuarioId: usuario.id!,
      debeCambiarContrasena: usuario.debeCambiarContrasena,
    };
  }
}
