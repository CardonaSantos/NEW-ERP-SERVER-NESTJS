import { Inject, Injectable } from '@nestjs/common';

import { ProveedorOpcion } from '../queries/proveedor.read-model';
import {
  PROVEEDOR_QUERY,
  ProveedorQueryPort,
} from '../queries/proveedor-query.port';

/** Proveedores activos para el select de una compra. */
@Injectable()
export class ListarOpcionesProveedorUseCase {
  constructor(
    @Inject(PROVEEDOR_QUERY) private readonly consultas: ProveedorQueryPort,
  ) {}

  execute(input: { search?: string }): Promise<ProveedorOpcion[]> {
    return this.consultas.findOpciones(input.search ?? null);
  }
}
