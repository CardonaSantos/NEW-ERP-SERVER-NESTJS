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
import {
  EMPRESA,
  EmpresaFacadePort,
} from 'src/modules/plataforma/empresa/public/empresa.facade.port';

import { UsuarioNoEncontradoError } from '../../domain/errors/usuario.errors';
import { asegurarQuedaAdministrador } from '../../domain/policies/administradores.policy';
import {
  USUARIO_REPOSITORY,
  UsuarioRepositoryPort,
} from '../../domain/ports/usuario-repository.port';
import { AsignacionPedida } from '../../domain/props/usuario.props';
import { cambiosDeAsignaciones } from '../services/auditoria-asignaciones';
import { ReglasUsuarioService } from '../services/reglas-usuario.service';

export type CambiarSucursalesUsuarioInput = {
  actor: ActorAuditoria;
  usuarioId: number;
  /** El conjunto completo: una fila por sucursal con su rol. */
  asignaciones: AsignacionPedida[];
};

export type CambiarSucursalesUsuarioResult = {
  agregadas: AsignacionPedida[];
  quitadas: AsignacionPedida[];
};

/**
 * Fija el rol del usuario en cada sucursal. Vale en la siguiente petición:
 * si le quitan la sucursal activa, la sesión queda sin sucursal.
 */
@Injectable()
export class CambiarSucursalesUsuarioUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarios: UsuarioRepositoryPort,
    private readonly reglas: ReglasUsuarioService,
    @Inject(EMPRESA) private readonly empresa: EmpresaFacadePort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(
    input: CambiarSucursalesUsuarioInput,
  ): Promise<CambiarSucursalesUsuarioResult> {
    return this.unidad.ejecutar(async () => {
      const usuario = await this.usuarios.findById(input.usuarioId);
      if (!usuario) throw new UsuarioNoEncontradoError();

      const leidoEn = usuario.actualizadoEn;
      const resultado = usuario.reemplazarAsignaciones(
        input.asignaciones,
        input.actor.usuarioId,
        this.reloj.ahora(),
      );
      if (resultado.agregadas.length === 0 && resultado.quitadas.length === 0) {
        return resultado;
      }

      await this.reglas.asegurarAsignacionesValidas(resultado.agregadas);

      if (usuario.activo) {
        asegurarQuedaAdministrador(
          await this.usuarios.esAdministradorActivo(input.usuarioId),
          await this.usuarios.incluyeAdministrador(usuario.asignaciones),
          await this.usuarios.contarOtrosAdministradores(input.usuarioId),
        );
      }

      await this.usuarios.update(usuario, leidoEn);
      await this.empresa.incrementarVersionPermisos();

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'USUARIO_SUCURSALES_CAMBIADAS',
        entidad: 'Usuario',
        entidadId: input.usuarioId,
        cambios: cambiosDeAsignaciones(resultado.agregadas, resultado.quitadas),
      });

      return resultado;
    });
  }
}
