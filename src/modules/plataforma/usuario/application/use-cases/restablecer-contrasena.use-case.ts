import { Inject, Injectable } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';
import {
  UNIDAD_DE_TRABAJO,
  UnidadDeTrabajoPort,
} from 'src/common/transaccion/unidad-de-trabajo.port';
import {
  ActorAuditoria,
  AUDITORIA,
  AuditoriaFacadePort,
} from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

import { UsuarioNoEncontradoError } from '../../domain/errors/usuario.errors';
import { asegurarNoEsSiMismo } from '../../domain/policies/administradores.policy';
import { asegurarContrasenaValida } from '../../domain/policies/datos-usuario.policy';
import {
  USUARIO_REPOSITORY,
  UsuarioRepositoryPort,
} from '../../domain/ports/usuario-repository.port';
import {
  HASH_CONTRASENA,
  HashContrasenaPort,
} from '../ports/hash-contrasena.port';

export type RestablecerContrasenaInput = {
  actor: ActorAuditoria;
  usuarioId: number;
  contrasenaTemporal: string;
};

export type RestablecerContrasenaResult = { usuarioId: number };

/**
 * El admin fija una contraseña temporal. Las sesiones abiertas del usuario
 * dejan de valer (fueron autenticadas antes del cambio) y al entrar debe
 * cambiarla.
 */
@Injectable()
export class RestablecerContrasenaUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarios: UsuarioRepositoryPort,
    @Inject(HASH_CONTRASENA) private readonly hash: HashContrasenaPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  async execute(
    input: RestablecerContrasenaInput,
  ): Promise<RestablecerContrasenaResult> {
    asegurarNoEsSiMismo(
      input.actor.usuarioId,
      input.usuarioId,
      'Para cambiar tu contraseña usa Mi cuenta.',
    );
    asegurarContrasenaValida(input.contrasenaTemporal);
    const hashTemporal = await this.hash.hash(input.contrasenaTemporal);

    return this.unidad.ejecutar(async () => {
      const usuario = await this.usuarios.findById(input.usuarioId);
      if (!usuario) throw new UsuarioNoEncontradoError();

      const leidoEn = usuario.actualizadoEn;
      usuario.restablecerContrasena(hashTemporal, this.reloj.ahora());
      await this.usuarios.update(usuario, leidoEn);

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'CONTRASENA_RESTABLECIDA',
        entidad: 'Usuario',
        entidadId: input.usuarioId,
      });

      return { usuarioId: input.usuarioId };
    });
  }
}
