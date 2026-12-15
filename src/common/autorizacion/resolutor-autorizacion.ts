import { Inject, Injectable } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';

import { CacheMemoria } from './cache-memoria';
import {
  FUENTE_AUTORIZACION,
  FuenteAutorizacionPort,
  SesionAutorizada,
} from './fuente-autorizacion.port';
import { construirHabilidad, HabilidadUsuario } from './habilidad';

const TTL_MS = 60_000;

/**
 * Módulos activos y habilidades con caché. La clave lleva versionPermisos:
 * cualquier cambio de roles, permisos, módulos o asignaciones lo sube y se
 * ve en la siguiente petición.
 */
@Injectable()
export class ResolutorAutorizacion {
  private readonly modulos = new CacheMemoria<Set<string>>(TTL_MS);

  private readonly habilidades = new CacheMemoria<HabilidadUsuario>(TTL_MS);

  constructor(
    @Inject(FUENTE_AUTORIZACION)
    private readonly fuente: FuenteAutorizacionPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  modulosActivos(versionPermisos: number): Promise<Set<string>> {
    const ahora = this.reloj.ahora();

    return this.modulos.obtener(
      `${versionPermisos}`,
      ahora.getTime(),
      async () => new Set(await this.fuente.modulosActivos(ahora)),
    );
  }

  habilidad(sesion: SesionAutorizada): Promise<HabilidadUsuario> {
    const ahora = this.reloj.ahora();

    return this.habilidades.obtener(
      `${sesion.versionPermisos}:${sesion.usuarioId}:${sesion.sucursalActivaId ?? '-'}`,
      ahora.getTime(),
      async () =>
        construirHabilidad(
          await this.fuente.permisosEfectivos(sesion.usuarioId, ahora),
          sesion.sucursalActivaId,
        ),
    );
  }
}
