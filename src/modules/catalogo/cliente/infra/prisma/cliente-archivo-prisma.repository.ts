import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { ClienteArchivoInvalidoError } from '../../domain/errors/cliente-archivo.errors';
import { ClienteArchivoRepositoryPort } from '../../domain/ports/cliente-archivo-repository.port';
import { ClienteArchivoItem } from '../../domain/policies/cliente-archivo.policy';

@Injectable()
export class ClienteArchivoPrismaRepository
  implements ClienteArchivoRepositoryPort
{
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async existePadre(clienteId: number): Promise<boolean> {
    return (await this.db.cliente.count({ where: { id: clienteId } })) === 1;
  }

  async archivoIds(clienteId: number): Promise<string[]> {
    const filas = await this.db.clienteArchivo.findMany({
      where: { clienteId },
      select: { archivoId: true },
    });
    return filas.map((f) => f.archivoId);
  }

  async reemplazar(
    clienteId: number,
    items: ClienteArchivoItem[],
  ): Promise<void> {
    try {
      await this.db.clienteArchivo.deleteMany({ where: { clienteId } });
      await this.db.clienteArchivo.createMany({
        data: items.map((i) => ({ clienteId, ...i })),
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        (error.code === 'P2002' || error.code === 'P2003')
      ) {
        throw new ClienteArchivoInvalidoError(
          'Un archivo no existe o ya está adjunto en otro registro.',
        );
      }
      throw error;
    }
  }
}
