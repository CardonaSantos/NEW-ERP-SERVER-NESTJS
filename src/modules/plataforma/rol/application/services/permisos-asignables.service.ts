import { Inject, Injectable } from '@nestjs/common';

import { PermisoNoDisponibleError } from '../../domain/errors/rol.errors';
import {
  ROL_REPOSITORY,
  RolRepositoryPort,
} from '../../domain/ports/rol-repository.port';

/** Comprueba que todas las claves pedidas se puedan asignar a un rol. */
@Injectable()
export class PermisosAsignablesService {
  constructor(
    @Inject(ROL_REPOSITORY) private readonly roles: RolRepositoryPort,
  ) {}

  async asegurar(claves: string[], ahora: Date): Promise<void> {
    const unicas = [...new Set(claves)];
    if (unicas.length === 0) return;

    const asignables = await this.roles.permisosAsignables(unicas, ahora);
    if (asignables.length !== unicas.length) {
      throw new PermisoNoDisponibleError();
    }
  }
}
