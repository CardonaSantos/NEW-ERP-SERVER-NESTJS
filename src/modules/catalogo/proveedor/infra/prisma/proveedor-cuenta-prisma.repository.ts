import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { ProveedorCuentaEntity } from '../../domain/entities/proveedor-cuenta.entity';
import {
  ProveedorCuentaDuplicadoError,
  ProveedorCuentaEnUsoError,
  ProveedorCuentaNoPerteneceError,
  ProveedorCuentaReferenciaInvalidaError,
} from '../../domain/errors/proveedor-cuenta.errors';
import { ProveedorCuentaRepositoryPort } from '../../domain/ports/proveedor-cuenta-repository.port';
import { ProveedorCuentaPrismaMapper } from './proveedor-cuenta-prisma.mapper';

/** Traduce los errores de Prisma al de dominio que corresponde (estándar §8.1). */
function traducirEscritura(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    return new ProveedorCuentaDuplicadoError();
  }
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2003'
  ) {
    return new ProveedorCuentaReferenciaInvalidaError();
  }
  return error;
}

function traducirBorrado(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2003'
  ) {
    return new ProveedorCuentaEnUsoError();
  }
  return error;
}

@Injectable()
export class ProveedorCuentaPrismaRepository
  implements ProveedorCuentaRepositoryPort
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
    items: ProveedorCuentaEntity[],
  ): Promise<void> {
    const existentes = new Set(
      (
        await this.db.proveedorCuentaBancaria.findMany({
          where: { proveedorId },
          select: { id: true },
        })
      ).map((f) => f.id),
    );
    const entrantes = items
      .map((i) => i.id)
      .filter((id): id is number => id !== null);
    if (entrantes.some((id) => !existentes.has(id))) {
      throw new ProveedorCuentaNoPerteneceError();
    }

    try {
      await this.db.proveedorCuentaBancaria.deleteMany({
        where: { proveedorId, id: { notIn: entrantes } },
      });
    } catch (error) {
      throw traducirBorrado(error);
    }

    try {
      for (const item of items) {
        const data = ProveedorCuentaPrismaMapper.toData(item);
        if (item.id === null) {
          await this.db.proveedorCuentaBancaria.create({
            data: { ...data, proveedorId },
          });
        } else {
          await this.db.proveedorCuentaBancaria.update({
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
