import { Injectable } from '@nestjs/common';

import { UnidadFacadePort } from '../../public/unidad.facade.port';
import { ComprobarUnidadDisponiblesUseCase } from '../use-cases/comprobar-unidades-disponibles.use-case';

@Injectable()
export class UnidadFacade implements UnidadFacadePort {
  constructor(private readonly comprobar: ComprobarUnidadDisponiblesUseCase) {}

  estanDisponibles(ids: number[]): Promise<boolean> {
    return this.comprobar.execute({ ids });
  }
}
