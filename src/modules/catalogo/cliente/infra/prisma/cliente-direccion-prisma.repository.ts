import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { ClienteDireccionEntity } from '../../domain/entities/cliente-direccion.entity';
import {
  ClienteDireccionEnUsoError,
  ClienteDireccionNoPerteneceError,
  ClienteDireccionReferenciaInvalidaError,
} from '../../domain/errors/cliente-direccion.errors';
import { ClienteDireccionRepositoryPort } from '../../domain/ports/cliente-direccion-repository.port';
import { ClienteDireccionPrismaMapper } from './cliente-direccion-prisma.mapper';

/** Traduce los errores de Prisma al de dominio que corresponde (estándar §8.1). */
function traducirEscritura(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2003'
  ) {
    return new ClienteDireccionReferenciaInvalidaError();
  }
  return error;
}

function traducirBorrado(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2003'
  ) {
    return new ClienteDireccionEnUsoError();
  }
  return error;
}

@Injectable()
export class ClienteDireccionPrismaRepository
  implements ClienteDireccionRepositoryPort
{
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async existePadre(clienteId: number): Promise<boolean> {
    return (await this.db.cliente.count({ where: { id: clienteId } })) === 1;
  }

  async sincronizar(
    clienteId: number,
    items: ClienteDireccionEntity[],
  ): Promise<void> {
    const existentes = new Set(
      (
        await this.db.clienteDireccion.findMany({
          where: { clienteId },
          select: { id: true },
        })
      ).map((f) => f.id),
    );
    const entrantes = items
      .map((i) => i.id)
      .filter((id): id is number => id !== null);
    if (entrantes.some((id) => !existentes.has(id))) {
      throw new ClienteDireccionNoPerteneceError();
    }

    const conMunicipio = items
      .map((i) => i.toPrimitives())
      .filter((p) => p.departamentoId !== null && p.municipioId !== null);
    for (const p of conMunicipio) {
      const coincide = await this.db.municipio.count({
        where: { id: p.municipioId!, departamentoId: p.departamentoId! },
      });
      if (coincide !== 1) throw new ClienteDireccionReferenciaInvalidaError();
    }

    try {
      await this.db.clienteDireccion.deleteMany({
        where: { clienteId, id: { notIn: entrantes } },
      });
    } catch (error) {
      throw traducirBorrado(error);
    }

    try {
      for (const item of items) {
        const data = ClienteDireccionPrismaMapper.toData(item);
        if (item.id === null) {
          await this.db.clienteDireccion.create({
            data: { ...data, clienteId },
          });
        } else {
          await this.db.clienteDireccion.update({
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
