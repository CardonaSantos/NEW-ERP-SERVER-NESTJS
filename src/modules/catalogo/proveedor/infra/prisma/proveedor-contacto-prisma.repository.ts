import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { ProveedorContactoEntity } from '../../domain/entities/proveedor-contacto.entity';
import {
  ProveedorContactoEnUsoError,
  ProveedorContactoNoPerteneceError,
  ProveedorContactoReferenciaInvalidaError,
} from '../../domain/errors/proveedor-contacto.errors';
import { ProveedorContactoRepositoryPort } from '../../domain/ports/proveedor-contacto-repository.port';
import { ProveedorContactoPrismaMapper } from './proveedor-contacto-prisma.mapper';

/** Traduce los errores de Prisma al de dominio que corresponde (estándar §8.1). */
function traducirEscritura(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2003'
  ) {
    return new ProveedorContactoReferenciaInvalidaError();
  }
  return error;
}

function traducirBorrado(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2003'
  ) {
    return new ProveedorContactoEnUsoError();
  }
  return error;
}

@Injectable()
export class ProveedorContactoPrismaRepository
  implements ProveedorContactoRepositoryPort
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

  async sincronizar(
    proveedorId: number,
    items: ProveedorContactoEntity[],
  ): Promise<void> {
    const existentes = new Set(
      (
        await this.db.proveedorContacto.findMany({
          where: { proveedorId },
          select: { id: true },
        })
      ).map((f) => f.id),
    );
    const entrantes = items
      .map((i) => i.id)
      .filter((id): id is number => id !== null);
    if (entrantes.some((id) => !existentes.has(id))) {
      throw new ProveedorContactoNoPerteneceError();
    }

    try {
      await this.db.proveedorContacto.deleteMany({
        where: { proveedorId, id: { notIn: entrantes } },
      });
    } catch (error) {
      throw traducirBorrado(error);
    }

    try {
      for (const item of items) {
        const data = ProveedorContactoPrismaMapper.toData(item);
        if (item.id === null) {
          await this.db.proveedorContacto.create({
            data: { ...data, proveedorId },
          });
        } else {
          await this.db.proveedorContacto.update({
            where: { id: item.id },
            data,
          });
        }
      }
    } catch (error) {
      throw traducirEscritura(error);
    }
  }
}
