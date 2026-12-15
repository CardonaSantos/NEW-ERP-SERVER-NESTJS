import { Inject, Injectable } from '@nestjs/common';

import {
  ARCHIVO,
  ArchivoFacadePort,
} from 'src/modules/plataforma/archivo/public/archivo.facade.port';

import { porId } from '../../../archivo-vista';
import { ClienteNoEncontradoError } from '../../domain/errors/cliente.errors';
import { ClienteDetalleVista } from '../queries/cliente-vista';
import { CLIENTE_QUERY, ClienteQueryPort } from '../queries/cliente-query.port';

@Injectable()
export class ObtenerClienteUseCase {
  constructor(
    @Inject(CLIENTE_QUERY) private readonly consultas: ClienteQueryPort,
    @Inject(ARCHIVO) private readonly archivos: ArchivoFacadePort,
  ) {}

  async execute(input: { clienteId: number }): Promise<ClienteDetalleVista> {
    const detalle = await this.consultas.findDetail(input.clienteId);
    if (!detalle) throw new ClienteNoEncontradoError();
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
