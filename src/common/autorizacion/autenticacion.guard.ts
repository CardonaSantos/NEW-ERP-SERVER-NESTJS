import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';

import { leerAcceso } from './acceso.decorators';
import {
  CambioContrasenaRequeridoError,
  NoAutenticadoError,
  ProhibidoError,
} from './autorizacion.errors';
import {
  FUENTE_AUTORIZACION,
  FuenteAutorizacionPort,
} from './fuente-autorizacion.port';
import { PeticionAutorizada } from './peticion-autorizada';
import { leerClaims } from './token-acceso';

/** "Bearer <token>", esquema sin distinguir mayúsculas (igual que el CRM). */
const CABECERA_BEARER = /^\s*bearer\s+(\S+)\s*$/i;

/**
 * Paso 1 (estándar §6.1): JWT válido y sesión viva en la BD.
 *
 * También niega por defecto: una ruta sin `@Public`, `@SoloAutenticado` ni
 * `@Requiere` responde 403. Quien entró con contraseña temporal solo usa
 * las rutas marcadas `conContrasenaTemporal`.
 */
@Injectable()
export class AutenticacionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    @Inject(FUENTE_AUTORIZACION)
    private readonly fuente: FuenteAutorizacionPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Los gateways WS validan su propio handshake (etapa de sockets).
    if (context.getType() !== 'http') return true;

    const acceso = leerAcceso(this.reflector, context);
    if (!acceso) throw new ProhibidoError();
    if (acceso.tipo === 'publico') return true;

    const peticion = context.switchToHttp().getRequest<PeticionAutorizada>();
    const cabecera = peticion.headers.authorization;
    const token =
      typeof cabecera === 'string' ? CABECERA_BEARER.exec(cabecera)?.[1] : null;
    if (!token) throw new NoAutenticadoError();

    let payload: unknown;
    try {
      payload = await this.jwt.verifyAsync(token);
    } catch {
      throw new NoAutenticadoError();
    }

    const claims = leerClaims(payload);
    if (!claims) throw new NoAutenticadoError();

    const sesion = await this.fuente.sesionVigente(
      claims.sesionId,
      claims.usuarioId,
      this.reloj.ahora(),
    );
    if (!sesion) throw new NoAutenticadoError();

    const permiteTemporal =
      acceso.tipo === 'autenticado' && acceso.conContrasenaTemporal;
    if (sesion.debeCambiarContrasena && !permiteTemporal) {
      throw new CambioContrasenaRequeridoError();
    }

    peticion.autorizacion = { sesion };
    peticion.user = { id: sesion.usuarioId };

    return true;
  }
}
