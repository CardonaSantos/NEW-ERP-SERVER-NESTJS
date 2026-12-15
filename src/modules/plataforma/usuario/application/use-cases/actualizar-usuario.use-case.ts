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
  cambio,
} from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

import { UsuarioNoEncontradoError } from '../../domain/errors/usuario.errors';
import {
  USUARIO_REPOSITORY,
  UsuarioRepositoryPort,
} from '../../domain/ports/usuario-repository.port';
import { ActualizarUsuarioProps } from '../../domain/props/usuario.props';

export type ActualizarUsuarioInput = ActualizarUsuarioProps & {
  actor: ActorAuditoria;
  usuarioId: number;
};

export type ActualizarUsuarioResult = { camposCambiados: string[] };

@Injectable()
export class ActualizarUsuarioUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarios: UsuarioRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: ActualizarUsuarioInput): Promise<ActualizarUsuarioResult> {
    const { actor, usuarioId, ...cambios } = input;

    return this.unidad.ejecutar(async () => {
      const usuario = await this.usuarios.findById(usuarioId);
      if (!usuario) throw new UsuarioNoEncontradoError();

      const antes = usuario.toPrimitives();
      const camposCambiados = usuario.actualizarDatos(
        cambios,
        this.reloj.ahora(),
      );
      if (camposCambiados.length === 0) return { camposCambiados };

      await this.usuarios.update(usuario, antes.actualizadoEn);

      const despues = usuario.toPrimitives();
      const valor = (p: typeof antes, campo: string) =>
        campo === 'correo' || campo === 'nombre'
          ? p[campo]
          : p.perfil[campo as keyof typeof p.perfil];

      await this.auditoria.registrar({
        actor,
        accion: 'USUARIO_EDITADO',
        entidad: 'Usuario',
        entidadId: usuarioId,
        cambios: camposCambiados.flatMap((c) =>
          cambio(c, valor(antes, c), valor(despues, c)),
        ),
      });

      return { camposCambiados };
    });
  }
}
