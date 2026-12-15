import { Inject, Injectable } from '@nestjs/common';

import {
  ARCHIVO,
  ArchivoFacadePort,
} from 'src/modules/plataforma/archivo/public/archivo.facade.port';

import { porId } from '../../../archivo-vista';
import { ProveedorNoEncontradoError } from '../../domain/errors/proveedor.errors';
import { ProveedorDetalleVista } from '../queries/proveedor-vista';
import {
  PROVEEDOR_QUERY,
  ProveedorQueryPort,
} from '../queries/proveedor-query.port';

@Injectable()
export class ObtenerProveedorUseCase {
  constructor(
    @Inject(PROVEEDOR_QUERY) private readonly consultas: ProveedorQueryPort,
    @Inject(ARCHIVO) private readonly archivos: ArchivoFacadePort,
  ) {}

  async execute(input: {
    proveedorId: number;
  }): Promise<ProveedorDetalleVista> {
    const detalle = await this.consultas.findDetail(input.proveedorId);
    if (!detalle) throw new ProveedorNoEncontradoError();
    const vistas = porId(
      await this.archivos.describir(detalle.archivos.map((a) => a.archivoId)),
    );
    return {
      ...detalle,
      archivos: detalle.archivos.map((a) => ({
        ...a,
        archivo: vistas.get(a.archivoId) ?? null,
      })),
    };
  }
}
