import { Injectable } from '@nestjs/common';

import { AtributoFacadePort } from '../../public/atributo.facade.port';
import { ComprobarAtributoDisponiblesUseCase } from '../use-cases/comprobar-atributos-disponibles.use-case';

@Injectable()
export class AtributoFacade implements AtributoFacadePort {
  constructor(
    private readonly comprobar: ComprobarAtributoDisponiblesUseCase,
  ) {}

  estanDisponibles(ids: number[]): Promise<boolean> {
    return this.comprobar.execute({ ids });
  }
}
