import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { partirClavePermiso } from 'src/common/modulos/manifiesto';

import { leerAcceso } from './acceso.decorators';
import {
  LicenciaSuspendidaError,
  ModuloNoContratadoError,
} from './autorizacion.errors';
import { PeticionAutorizada } from './peticion-autorizada';
import { ResolutorAutorizacion } from './resolutor-autorizacion';

/**
 * Paso 2 (estándar §6.1): la licencia está vigente y el contexto del
 * permiso (prefijo de la clave) está activo en `ModuloActivo`.
 */
@Injectable()
export class LicenciaGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly resolutor: ResolutorAutorizacion,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') return true;

    const acceso = leerAcceso(this.reflector, context);
    if (acceso?.tipo !== 'permiso') return true;

    const { sesion } = context
      .switchToHttp()
      .getRequest<PeticionAutorizada>().autorizacion!;

    if (sesion.licenciaSuspendida) throw new LicenciaSuspendidaError();

    const activos = await this.resolutor.modulosActivos(sesion.versionPermisos);
    if (!activos.has(partirClavePermiso(acceso.clave).modulo)) {
      throw new ModuloNoContratadoError();
    }

    return true;
  }
}
