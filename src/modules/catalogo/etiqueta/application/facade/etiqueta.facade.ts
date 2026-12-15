import { Injectable } from '@nestjs/common';

import { EtiquetaFacadePort } from '../../public/etiqueta.facade.port';
import { ComprobarEtiquetaDisponiblesUseCase } from '../use-cases/comprobar-etiquetas-disponibles.use-case';

@Injectable()
export class EtiquetaFacade implements EtiquetaFacadePort {
  constructor(
    private readonly comprobar: ComprobarEtiquetaDisponiblesUseCase,
  ) {}

  estanDisponibles(ids: number[]): Promise<boolean> {
    return this.comprobar.execute({ ids });
  }
}
