import { Inject, Injectable, Logger } from '@nestjs/common';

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

import { UsuarioEntity } from '../../domain/entities/usuario.entity';
import { UsuarioCorreoDuplicadoError } from '../../domain/errors/usuario.errors';
import {
  asegurarContrasenaValida,
  normalizarCorreo,
} from '../../domain/policies/datos-usuario.policy';
import {
  USUARIO_REPOSITORY,
  UsuarioRepositoryPort,
} from '../../domain/ports/usuario-repository.port';
import { AsignacionPedida } from '../../domain/props/usuario.props';
import {
  HASH_CONTRASENA,
  HashContrasenaPort,
} from '../ports/hash-contrasena.port';
import { cambiosDeAsignaciones } from '../services/auditoria-asignaciones';
import { ReglasUsuarioService } from '../services/reglas-usuario.service';

export type CrearUsuarioInput = {
  actor: ActorAuditoria;
  correo: string;
  nombre: string;
  nombres: string;
  apellidos?: string | null;
  telefono?: string | null;
  puesto?: string | null;
  contrasenaTemporal: string;
  asignaciones: AsignacionPedida[];
};

export type CrearUsuarioResult = { usuarioId: number };

/**
 * Alta por el admin (decisión del dueño, 15-dic-2026): con sus sucursales y
 * roles y una contraseña temporal que el usuario cambia al entrar.
 */
@Injectable()
export class CrearUsuarioUseCase {
  private readonly logger = new Logger(CrearUsuarioUseCase.name);

  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarios: UsuarioRepositoryPort,
    @Inject(HASH_CONTRASENA) private readonly hash: HashContrasenaPort,
    private readonly reglas: ReglasUsuarioService,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  async execute(input: CrearUsuarioInput): Promise<CrearUsuarioResult> {
    asegurarContrasenaValida(input.contrasenaTemporal);

    // Antes de codificar (es lento): un correo repetido sale rápido.
    if (await this.usuarios.findByCorreo(normalizarCorreo(input.correo))) {
      throw new UsuarioCorreoDuplicadoError();
    }
    const contrasenaTemporalHash = await this.hash.hash(
      input.contrasenaTemporal,
    );

    const usuarioId = await this.unidad.ejecutar(async () => {
      const usuario = UsuarioEntity.create(
        {
          ...input,
          contrasenaTemporalHash,
          creadoPorId: input.actor.usuarioId,
        },
        this.reloj.ahora(),
      );

      await this.reglas.asegurarAsignacionesValidas(usuario.asignaciones);
      await this.reglas.asegurarCupo();

      const creado = await this.usuarios.create(usuario);

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'USUARIO_CREADO',
        entidad: 'Usuario',
        entidadId: creado.id!,
        cambios: [
          { campo: 'correo', anterior: null, nuevo: creado.correo },
          ...cambiosDeAsignaciones(creado.asignaciones, []),
        ],
      });

      return creado.id!;
    });

    this.logger.log(
      `Usuario ${usuarioId} creado por el usuario ${input.actor.usuarioId}.`,
    );
    return { usuarioId };
  }
}
