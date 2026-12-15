import { Injectable } from '@nestjs/common';

import { ClienteFacadePort } from '../../public/cliente.facade.port';
import { ComprobarClienteDisponiblesUseCase } from '../use-cases/comprobar-clientes-disponibles.use-case';

@Injectable()
export class ClienteFacade implements ClienteFacadePort {
  constructor(private readonly comprobar: ComprobarClienteDisponiblesUseCase) {}

  estanDisponibles(ids: number[]): Promise<boolean> {
    return this.comprobar.execute({ ids });
  }
}
