import { Injectable } from '@nestjs/common';

import { GrupoClienteFacadePort } from '../../public/grupo-cliente.facade.port';
import { ComprobarGrupoClienteDisponiblesUseCase } from '../use-cases/comprobar-grupos-cliente-disponibles.use-case';

@Injectable()
export class GrupoClienteFacade implements GrupoClienteFacadePort {
  constructor(
    private readonly comprobar: ComprobarGrupoClienteDisponiblesUseCase,
  ) {}

  estanDisponibles(ids: number[]): Promise<boolean> {
    return this.comprobar.execute({ ids });
  }
}
