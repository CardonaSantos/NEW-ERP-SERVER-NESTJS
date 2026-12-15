import type { ClaimsAcceso } from 'src/common/autorizacion/token-acceso';
import type {
  AutenticarConContrasenaResult,
  UsuarioFacadePort,
} from 'src/modules/plataforma/usuario/public/usuario.facade.port';

import type {
  IntentoAutenticacion,
  IntentosAutenticacionPort,
} from '../../application/ports/intentos-autenticacion.port';
import type { TokensPort } from '../../application/ports/tokens.port';
import type { AutenticacionQueryPort } from '../../application/queries/autenticacion-query.port';
import type {
  CuentaSesion,
  SucursalAsignada,
} from '../../application/queries/autenticacion.read-model';
import { SesionEntity } from '../../domain/entities/sesion.entity';
import { MotivoRevocacion } from '../../domain/enums/motivo-revocacion.enum';
import type {
  RefreshGuardado,
  SesionRepositoryPort,
} from '../../domain/ports/sesion-repository.port';

type RefreshFila = RefreshGuardado & { sesionId: string; hash: string };

export class SesionRepositoryFake implements SesionRepositoryPort {
  sesiones = new Map<string, SesionEntity>();
  refresh: RefreshFila[] = [];
  private siguiente = 1;

  async create(sesion: SesionEntity, r: { hash: string; expiraEn: Date }) {
    const id = `sesion-${this.siguiente++}`;
    const creada = SesionEntity.hydrate({ ...sesion.toPrimitives(), id });
    this.sesiones.set(id, creada);
    this.agregarRefresh(id, r);
    return SesionEntity.hydrate(creada.toPrimitives());
  }

  async findById(id: string) {
    const s = this.sesiones.get(id);
    return s ? SesionEntity.hydrate(s.toPrimitives()) : null;
  }

  async findPorRefresh(hash: string) {
    const r = this.refresh.find((f) => f.hash === hash);
    if (!r) return null;
    return {
      sesion: (await this.findById(r.sesionId))!,
      refresh: {
        id: r.id,
        expiraEn: r.expiraEn,
        usadoEn: r.usadoEn,
        revocadoEn: r.revocadoEn,
      },
    };
  }

  async rotarRefresh(
    refreshId: number,
    sesion: SesionEntity,
    nuevo: { hash: string; expiraEn: Date },
    ahora: Date,
  ) {
    const r = this.refresh.find((f) => f.id === refreshId)!;
    if (r.usadoEn || r.revocadoEn) return false;
    r.usadoEn = ahora;
    this.agregarRefresh(sesion.id!, nuevo);
    await this.update(sesion);
    return true;
  }

  async update(sesion: SesionEntity) {
    this.sesiones.set(sesion.id!, SesionEntity.hydrate(sesion.toPrimitives()));
  }

  async revocar(ids: string[], motivo: MotivoRevocacion, ahora: Date) {
    let n = 0;
    for (const id of ids) {
      const s = this.sesiones.get(id);
      if (s?.revocar(motivo, ahora)) n++;
      for (const r of this.refresh) {
        if (r.sesionId === id && !r.revocadoEn) r.revocadoEn = ahora;
      }
    }
    return n;
  }

  async idsSinRevocar(usuarioId: number, exceptoId?: string) {
    return [...this.sesiones.values()]
      .filter((s) => s.usuarioId === usuarioId && !s.toPrimitives().revocadaEn)
      .map((s) => s.id!)
      .filter((id) => id !== exceptoId);
  }

  private agregarRefresh(
    sesionId: string,
    r: { hash: string; expiraEn: Date },
  ) {
    this.refresh.push({
      id: this.refresh.length + 1,
      sesionId,
      hash: r.hash,
      expiraEn: r.expiraEn,
      usadoEn: null,
      revocadoEn: null,
    });
  }
}

/** Tokens predecibles: `opaco-1`, `opaco-2`…; el hash antepone `h:`. */
export class TokensFake implements TokensPort {
  firmados: ClaimsAcceso[] = [];
  private n = 0;

  async firmarAcceso(claims: ClaimsAcceso) {
    this.firmados.push(claims);
    return { token: `access-${this.firmados.length}`, expiraEnSegundos: 900 };
  }

  generarOpaco() {
    return `opaco-${++this.n}`;
  }

  hash(valor: string) {
    return `h:${valor}`;
  }
}

export class IntentosFake implements IntentosAutenticacionPort {
  registrados: IntentoAutenticacion[] = [];

  async registrar(intento: IntentoAutenticacion) {
    this.registrados.push(intento);
  }
}

export class AutenticacionQueryFake implements AutenticacionQueryPort {
  cuentas = new Map<number, CuentaSesion>();
  asignadas = new Map<number, SucursalAsignada[]>();
  version = 1;

  async cuenta(usuarioId: number) {
    return this.cuentas.get(usuarioId) ?? null;
  }
  async sucursalesAsignadas(usuarioId: number) {
    return this.asignadas.get(usuarioId) ?? [];
  }
  async versionPermisos() {
    return this.version;
  }
  async miContexto() {
    return null;
  }
  async sesionesVigentes() {
    return [];
  }
}

export class UsuarioFacadeFake implements UsuarioFacadePort {
  respuesta: AutenticarConContrasenaResult = {
    aceptado: true,
    usuarioId: 7,
    debeCambiarContrasena: false,
  };

  async autenticarConContrasena() {
    return this.respuesta;
  }

  async cambiarMiContrasena() {
    return { cambiadaEn: new Date() };
  }
}
