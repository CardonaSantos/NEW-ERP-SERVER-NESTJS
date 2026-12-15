import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { AtributoValorEntity } from '../../domain/entities/atributo-valor.entity';
import {
  AtributoValorDuplicadoError,
  AtributoValorEnUsoError,
  AtributoValorNoPerteneceError,
  AtributoValorReferenciaInvalidaError,
} from '../../domain/errors/atributo-valor.errors';
import { AtributoValorRepositoryPort } from '../../domain/ports/atributo-valor-repository.port';
import { AtributoValorPrismaMapper } from './atributo-valor-prisma.mapper';

/** Traduce los errores de Prisma al de dominio que corresponde (estándar §8.1). */
function traducirEscritura(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    return new AtributoValorDuplicadoError();
  }
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2003'
  ) {
    return new AtributoValorReferenciaInvalidaError();
  }
  return error;
}

function traducirBorrado(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2003'
  ) {
    return new AtributoValorEnUsoError();
  }
  return error;
}

@Injectable()
export class AtributoValorPrismaRepository
  implements AtributoValorRepositoryPort
{
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async existePadre(atributoId: number): Promise<boolean> {
    return (await this.db.atributo.count({ where: { id: atributoId } })) === 1;
  }

  async sincronizar(
    atributoId: number,
    items: AtributoValorEntity[],
  ): Promise<void> {
    const existentes = new Set(
      (
        await this.db.atributoValor.findMany({
          where: { atributoId },
          select: { id: true },
        })
      ).map((f) => f.id),
    );
    const entrantes = items
      .map((i) => i.id)
      .filter((id): id is number => id !== null);
    if (entrantes.some((id) => !existentes.has(id))) {
      throw new AtributoValorNoPerteneceError();
    }

    try {
      await this.db.atributoValor.deleteMany({
        where: { atributoId, id: { notIn: entrantes } },
      });
    } catch (error) {
      throw traducirBorrado(error);
    }

    try {
      for (const item of items) {
        const data = AtributoValorPrismaMapper.toData(item);
        if (item.id === null) {
          await this.db.atributoValor.create({ data: { ...data, atributoId } });
        } else {
          await this.db.atributoValor.update({ where: { id: item.id }, data });
        }
      }
    } catch (error) {
      throw traducirEscritura(error);
    }
  }
}
