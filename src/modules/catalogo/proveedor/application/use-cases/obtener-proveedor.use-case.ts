import { Inject, Injectable } from '@nestjs/common';

import { ProveedorNoEncontradoError } from '../../domain/errors/proveedor.errors';
import { ProveedorDetalle } from '../queries/proveedor.read-model';
import {
  PROVEEDOR_QUERY,
  ProveedorQueryPort,
} from '../queries/proveedor-query.port';

@Injectable()
export class ObtenerProveedorUseCase {
  constructor(
    @Inject(PROVEEDOR_QUERY) private readonly consultas: ProveedorQueryPort,
  ) {}

  async execute(input: { proveedorId: number }): Promise<ProveedorDetalle> {
    const detalle = await this.consultas.findDetail(input.proveedorId);
    if (!detalle) throw new ProveedorNoEncontradoError();
    return detalle;
  }
}
