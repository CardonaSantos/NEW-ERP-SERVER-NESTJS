import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { ClienteDocumentoEntity } from '../../domain/entities/cliente-documento.entity';
import {
  ClienteDocumentoDuplicadoError,
  ClienteDocumentoEnUsoError,
  ClienteDocumentoNoPerteneceError,
  ClienteDocumentoReferenciaInvalidaError,
} from '../../domain/errors/cliente-documento.errors';
import { ClienteDocumentoRepositoryPort } from '../../domain/ports/cliente-documento-repository.port';
import { ClienteDocumentoPrismaMapper } from './cliente-documento-prisma.mapper';

/** Traduce los errores de Prisma al de dominio que corresponde (estándar §8.1). */
function traducirEscritura(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    return new ClienteDocumentoDuplicadoError();
  }
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2003'
  ) {
    return new ClienteDocumentoReferenciaInvalidaError();
  }
  return error;
}

function traducirBorrado(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2003'
  ) {
    return new ClienteDocumentoEnUsoError();
  }
  return error;
}

@Injectable()
export class ClienteDocumentoPrismaRepository
  implements ClienteDocumentoRepositoryPort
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
    items: ClienteDocumentoEntity[],
  ): Promise<void> {
    const existentes = new Set(
      (
        await this.db.clienteDocumento.findMany({
          where: { clienteId },
          select: { id: true },
        })
      ).map((f) => f.id),
    );
    const entrantes = items
      .map((i) => i.id)
      .filter((id): id is number => id !== null);
    if (entrantes.some((id) => !existentes.has(id))) {
      throw new ClienteDocumentoNoPerteneceError();
    }

    try {
      await this.db.clienteDocumento.deleteMany({
        where: { clienteId, id: { notIn: entrantes } },
      });
    } catch (error) {
      throw traducirBorrado(error);
    }

    try {
      for (const item of items) {
        const data = ClienteDocumentoPrismaMapper.toData(item);
        if (item.id === null) {
          await this.db.clienteDocumento.create({
            data: { ...data, clienteId },
          });
        } else {
          await this.db.clienteDocumento.update({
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
