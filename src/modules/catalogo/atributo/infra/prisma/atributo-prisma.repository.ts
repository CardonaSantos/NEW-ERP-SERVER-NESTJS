import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { AtributoEntity } from '../../domain/entities/atributo.entity';
import {
  AtributoNombreDuplicadoError,
  AtributoModificadoError,
} from '../../domain/errors/atributo.errors';
import { AtributoRepositoryPort } from '../../domain/ports/atributo-repository.port';
import { AtributoPrismaMapper } from './atributo-prisma.mapper';

/** Traduce el P2002 al duplicado que corresponde (estándar §8.1). */
function traducirDuplicado(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    return new AtributoNombreDuplicadoError();
  }
  return error;
}

@Injectable()
export class AtributoPrismaRepository implements AtributoRepositoryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async findById(id: number): Promise<AtributoEntity | null> {
    const r = await this.db.atributo.findUnique({ where: { id } });
    return r ? AtributoPrismaMapper.toDomain(r) : null;
  }

  async create(entity: AtributoEntity): Promise<AtributoEntity> {
    try {
      const r = await this.db.atributo.create({
        data: AtributoPrismaMapper.toCreatePersistence(entity),
      });
      return AtributoPrismaMapper.toDomain(r);
    } catch (error) {
      throw traducirDuplicado(error);
    }
  }

  async update(entity: AtributoEntity, leidaEn: Date): Promise<AtributoEntity> {
    try {
      const { count } = await this.db.atributo.updateMany({
        where: { id: entity.id!, actualizadoEn: leidaEn },
        data: AtributoPrismaMapper.toUpdatePersistence(entity),
      });
      if (count !== 1) throw new AtributoModificadoError();
    } catch (error) {
      throw traducirDuplicado(error);
    }
    return (await this.findById(entity.id!))!;
  }
}
