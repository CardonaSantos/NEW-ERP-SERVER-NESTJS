import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { ProveedorArchivoInvalidoError } from '../../domain/errors/proveedor-archivo.errors';
import { ProveedorArchivoRepositoryPort } from '../../domain/ports/proveedor-archivo-repository.port';
import { ProveedorArchivoItem } from '../../domain/policies/proveedor-archivo.policy';

@Injectable()
export class ProveedorArchivoPrismaRepository
  implements ProveedorArchivoRepositoryPort
{
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async existePadre(proveedorId: number): Promise<boolean> {
    return (
      (await this.db.proveedor.count({ where: { id: proveedorId } })) === 1
    );
  }

  async archivoIds(proveedorId: number): Promise<string[]> {
    const filas = await this.db.proveedorArchivo.findMany({
      where: { proveedorId },
      select: { archivoId: true },
    });
    return filas.map((f) => f.archivoId);
  }

  async reemplazar(
    proveedorId: number,
    items: ProveedorArchivoItem[],
  ): Promise<void> {
    try {
      await this.db.proveedorArchivo.deleteMany({ where: { proveedorId } });
      await this.db.proveedorArchivo.createMany({
        data: items.map((i) => ({ proveedorId, ...i })),
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        (error.code === 'P2002' || error.code === 'P2003')
      ) {
        throw new ProveedorArchivoInvalidoError(
          'Un archivo no existe o ya está adjunto en otro registro.',
        );
      }
      throw error;
    }
  }
}
