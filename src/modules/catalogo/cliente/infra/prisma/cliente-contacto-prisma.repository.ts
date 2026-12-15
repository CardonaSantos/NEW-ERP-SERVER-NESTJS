import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { ClienteContactoEntity } from '../../domain/entities/cliente-contacto.entity';
import {
  ClienteContactoEnUsoError,
  ClienteContactoNoPerteneceError,
  ClienteContactoReferenciaInvalidaError,
} from '../../domain/errors/cliente-contacto.errors';
import { ClienteContactoRepositoryPort } from '../../domain/ports/cliente-contacto-repository.port';
import { ClienteContactoPrismaMapper } from './cliente-contacto-prisma.mapper';

/** Traduce los errores de Prisma al de dominio que corresponde (estándar §8.1). */
function traducirEscritura(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2003'
  ) {
    return new ClienteContactoReferenciaInvalidaError();
  }
  return error;
}

function traducirBorrado(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2003'
  ) {
    return new ClienteContactoEnUsoError();
  }
  return error;
}

@Injectable()
export class ClienteContactoPrismaRepository
  implements ClienteContactoRepositoryPort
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
    items: ClienteContactoEntity[],
  ): Promise<void> {
    const existentes = new Set(
      (
        await this.db.clienteContacto.findMany({
          where: { clienteId },
          select: { id: true },
        })
      ).map((f) => f.id),
    );
    const entrantes = items
      .map((i) => i.id)
      .filter((id): id is number => id !== null);
    if (entrantes.some((id) => !existentes.has(id))) {
      throw new ClienteContactoNoPerteneceError();
    }

    try {
      await this.db.clienteContacto.deleteMany({
        where: { clienteId, id: { notIn: entrantes } },
      });
    } catch (error) {
      throw traducirBorrado(error);
    }

    try {
      for (const item of items) {
        const data = ClienteContactoPrismaMapper.toData(item);
        if (item.id === null) {
          await this.db.clienteContacto.create({
            data: { ...data, clienteId },
          });
        } else {
          await this.db.clienteContacto.update({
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
