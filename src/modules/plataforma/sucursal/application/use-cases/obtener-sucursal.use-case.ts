import { Inject, Injectable } from '@nestjs/common';

import { SucursalNoEncontradaError } from '../../domain/errors/sucursal.errors';
import { SucursalDetalle } from '../queries/sucursal.read-model';
import {
  SUCURSAL_QUERY,
  SucursalQueryPort,
} from '../queries/sucursal-query.port';

@Injectable()
export class ObtenerSucursalUseCase {
  constructor(
    @Inject(SUCURSAL_QUERY) private readonly consultas: SucursalQueryPort,
  ) {}

  async execute(input: { sucursalId: number }): Promise<SucursalDetalle> {
    const sucursal = await this.consultas.findDetail(input.sucursalId);
    if (!sucursal) throw new SucursalNoEncontradaError();
    return sucursal;
  }
}
