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
import {
  asegurarNoEsSiMismo,
  asegurarQuedaAdministrador,
} from '../../domain/policies/administradores.policy';
import {
  USUARIO_REPOSITORY,
  UsuarioRepositoryPort,
} from '../../domain/ports/usuario-repository.port';
import { ReglasUsuarioService } from '../services/reglas-usuario.service';

export type CambiarEstadoUsuarioInput = {
  actor: ActorAuditoria;
  usuarioId: number;
  activo: boolean;
};

export type CambiarEstadoUsuarioResult = {
  usuarioId: number;
  activo: boolean;
  cambio: boolean;
};

/**
 * Activa o desactiva una cuenta. Desactivarla corta su acceso en la
 * siguiente petición: la cadena de guards y el refresh revisan `activo`.
 */
@Injectable()
export class CambiarEstadoUsuarioUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarios: UsuarioRepositoryPort,
    private readonly reglas: ReglasUsuarioService,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(
    input: CambiarEstadoUsuarioInput,
  ): Promise<CambiarEstadoUsuarioResult> {
    return this.unidad.ejecutar(async () => {
      const usuario = await this.usuarios.findById(input.usuarioId);
      if (!usuario) throw new UsuarioNoEncontradoError();

      const leidoEn = usuario.actualizadoEn;
      const ahora = this.reloj.ahora();
      let cambio: boolean;

      if (input.activo) {
        if (!usuario.activo) await this.reglas.asegurarCupo();
        cambio = usuario.activar(ahora);
      } else {
        asegurarNoEsSiMismo(
          input.actor.usuarioId,
          input.usuarioId,
          'No puedes desactivar tu propia cuenta.',
        );
        asegurarQuedaAdministrador(
          await this.usuarios.esAdministradorActivo(input.usuarioId),
          false,
          await this.usuarios.contarOtrosAdministradores(input.usuarioId),
        );
        cambio = usuario.desactivar(ahora);
      }

      if (cambio) {
        await this.usuarios.update(usuario, leidoEn);
        await this.auditoria.registrar({
          actor: input.actor,
          accion: input.activo ? 'USUARIO_ACTIVADO' : 'USUARIO_DESACTIVADO',
          entidad: 'Usuario',
          entidadId: input.usuarioId,
        });
      }

      return { usuarioId: input.usuarioId, activo: input.activo, cambio };
    });
  }
}
