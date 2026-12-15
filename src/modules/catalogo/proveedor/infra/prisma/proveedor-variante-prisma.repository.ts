import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import {
  ProveedorVariantePrincipalDuplicadoError,
  ProveedorVarianteReferenciaInvalidaError,
} from '../../domain/errors/proveedor.errors';
import { ProveedorVarianteRepositoryPort } from '../../domain/ports/proveedor-variante-repository.port';
import { VarianteDelProveedor } from '../../domain/policies/proveedor-variante-coleccion.policy';

@Injectable()
export class ProveedorVariantePrismaRepository
  implements ProveedorVarianteRepositoryPort
{
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async reemplazar(
    proveedorId: number,
    items: VarianteDelProveedor[],
  ): Promise<void> {
    const db = this.transaccional.cliente;
    try {
      await db.proveedorVariante.deleteMany({ where: { proveedorId } });
      await db.proveedorVariante.createMany({
        data: items.map((i) => ({ proveedorId, ...i })),
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2003') {
          throw new ProveedorVarianteReferenciaInvalidaError();
        }
        if (error.code === 'P2002') {
          throw new ProveedorVariantePrincipalDuplicadoError();
        }
      }
      throw error;
    }
  }
}
