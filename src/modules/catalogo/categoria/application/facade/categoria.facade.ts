import { Injectable } from '@nestjs/common';

import { CategoriaFacadePort } from '../../public/categoria.facade.port';
import { ComprobarCategoriaDisponiblesUseCase } from '../use-cases/comprobar-categorias-disponibles.use-case';

@Injectable()
export class CategoriaFacade implements CategoriaFacadePort {
  constructor(
    private readonly comprobar: ComprobarCategoriaDisponiblesUseCase,
  ) {}

  estanDisponibles(ids: number[]): Promise<boolean> {
    return this.comprobar.execute({ ids });
  }
}
