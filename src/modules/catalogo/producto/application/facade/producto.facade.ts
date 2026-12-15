import { Injectable } from '@nestjs/common';

import { ProductoFacadePort } from '../../public/producto.facade.port';
import { ComprobarProductoDisponiblesUseCase } from '../use-cases/comprobar-productos-disponibles.use-case';

@Injectable()
export class ProductoFacade implements ProductoFacadePort {
  constructor(
    private readonly comprobar: ComprobarProductoDisponiblesUseCase,
  ) {}

  estanDisponibles(ids: number[]): Promise<boolean> {
    return this.comprobar.execute({ ids });
  }
}
