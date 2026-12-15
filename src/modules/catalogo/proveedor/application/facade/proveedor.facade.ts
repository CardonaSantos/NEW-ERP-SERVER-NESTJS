import { Injectable } from '@nestjs/common';

import { ProveedorFacadePort } from '../../public/proveedor.facade.port';
import { ComprobarProveedorDisponiblesUseCase } from '../use-cases/comprobar-proveedores-disponibles.use-case';

@Injectable()
export class ProveedorFacade implements ProveedorFacadePort {
  constructor(
    private readonly comprobar: ComprobarProveedorDisponiblesUseCase,
  ) {}

  estanDisponibles(ids: number[]): Promise<boolean> {
    return this.comprobar.execute({ ids });
  }
}
