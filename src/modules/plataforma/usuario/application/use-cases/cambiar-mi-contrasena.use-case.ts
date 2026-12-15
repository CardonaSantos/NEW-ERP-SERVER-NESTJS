import { Inject, Injectable } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';
import {
  UNIDAD_DE_TRABAJO,
  UnidadDeTrabajoPort,
} from 'src/common/transaccion/unidad-de-trabajo.port';
import {
  AUDITORIA,
  AuditoriaFacadePort,
} from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

import {
  ContrasenaActualIncorrectaError,
  ContrasenaInvalidaError,
  UsuarioNoEncontradoError,
} from '../../domain/errors/usuario.errors';
import { asegurarContrasenaValida } from '../../domain/policies/datos-usuario.policy';
import {
  USUARIO_REPOSITORY,
  UsuarioRepositoryPort,
} from '../../domain/ports/usuario-repository.port';
import {
  CambiarMiContrasenaInput,
  CambiarMiContrasenaResult,
} from '../../public/usuario.facade.port';
import {
  HASH_CONTRASENA,
  HashContrasenaPort,
} from '../ports/hash-contrasena.port';

/** El usuario cambia su contraseña confirmando la actual. */
@Injectable()
export class CambiarMiContrasenaUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarios: UsuarioRepositoryPort,
    @Inject(HASH_CONTRASENA) private readonly hash: HashContrasenaPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  async execute(
    input: CambiarMiContrasenaInput,
  ): Promise<CambiarMiContrasenaResult> {
    asegurarContrasenaValida(input.contrasenaNueva);

    const usuario = await this.usuarios.findById(input.actor.usuarioId);
    if (!usuario) throw new UsuarioNoEncontradoError();

    const actual = usuario.contrasenaHash ?? '';
    if (!(await this.hash.verificar(input.contrasenaActual, actual))) {
      throw new ContrasenaActualIncorrectaError();
    }
    if (await this.hash.verificar(input.contrasenaNueva, actual)) {
      throw new ContrasenaInvalidaError(
        'La contraseña nueva debe ser distinta de la actual.',
      );
    }
    const nuevoHash = await this.hash.hash(input.contrasenaNueva);

    return this.unidad.ejecutar(async () => {
      const vigente = await this.usuarios.findById(input.actor.usuarioId);
      if (!vigente) throw new UsuarioNoEncontradoError();

      const leidoEn = vigente.actualizadoEn;
      const cambiadaEn = this.reloj.ahora();
      vigente.cambiarContrasenaPropia(nuevoHash, cambiadaEn);
      await this.usuarios.update(vigente, leidoEn);

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'CONTRASENA_CAMBIADA',
        entidad: 'Usuario',
        entidadId: input.actor.usuarioId,
      });

      return { cambiadaEn };
    });
  }
}
