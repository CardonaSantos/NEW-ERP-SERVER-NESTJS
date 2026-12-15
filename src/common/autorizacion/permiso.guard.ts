import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { leerAcceso } from './acceso.decorators';
import { ProhibidoError, SucursalRequeridaError } from './autorizacion.errors';
import { puede, tienePorSucursal } from './habilidad';
import { PeticionAutorizada } from './peticion-autorizada';
import { ResolutorAutorizacion } from './resolutor-autorizacion';

/**
 * Pasos 3 y 4 (estándar §6.1): arma la habilidad CASL del usuario, revisa
 * la clave de `@Requiere` y, si el permiso es por sucursal, que valga en la
 * sucursal activa. Deja la habilidad en la petición para `@Actor()`.
 *
 * El paso 5 (PIN de supervisor) llega con la etapa de autorizaciones.
 */
@Injectable()
export class PermisoGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly resolutor: ResolutorAutorizacion,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') return true;

    const peticion = context.switchToHttp().getRequest<PeticionAutorizada>();
    const contexto = peticion.autorizacion;
    if (!contexto) return true;

    const { sesion } = contexto;
    const habilidad = await this.resolutor.habilidad(sesion);
    contexto.habilidad = habilidad;

    const acceso = leerAcceso(this.reflector, context);
    if (acceso?.tipo !== 'permiso') return true;

    if (
      sesion.sucursalActivaId === null &&
      tienePorSucursal(habilidad, acceso.clave)
    ) {
      throw new SucursalRequeridaError();
    }

    if (!puede(habilidad, acceso.clave, sesion.sucursalActivaId)) {
      throw new ProhibidoError();
    }

    return true;
  }
}
