import { Injectable } from '@nestjs/common';

import { MarcaFacadePort } from '../../public/marca.facade.port';
import { ComprobarMarcaDisponiblesUseCase } from '../use-cases/comprobar-marcas-disponibles.use-case';

@Injectable()
export class MarcaFacade implements MarcaFacadePort {
  constructor(private readonly comprobar: ComprobarMarcaDisponiblesUseCase) {}

  estanDisponibles(ids: number[]): Promise<boolean> {
    return this.comprobar.execute({ ids });
  }
}
