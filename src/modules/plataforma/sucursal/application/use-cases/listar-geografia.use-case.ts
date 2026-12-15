import { Inject, Injectable } from '@nestjs/common';

import { DepartamentoConMunicipios } from '../queries/sucursal.read-model';
import {
  SUCURSAL_QUERY,
  SucursalQueryPort,
} from '../queries/sucursal-query.port';

@Injectable()
export class ListarGeografiaUseCase {
  constructor(
    @Inject(SUCURSAL_QUERY) private readonly consultas: SucursalQueryPort,
  ) {}

  execute(): Promise<DepartamentoConMunicipios[]> {
    return this.consultas.geografia();
  }
}
