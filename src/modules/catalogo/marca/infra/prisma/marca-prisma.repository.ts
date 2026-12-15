import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { MarcaEntity } from '../../domain/entities/marca.entity';
import {
  MarcaNombreDuplicadoError,
  MarcaModificadaError,
} from '../../domain/errors/marca.errors';
import { MarcaRepositoryPort } from '../../domain/ports/marca-repository.port';
import { MarcaPrismaMapper } from './marca-prisma.mapper';

/** Traduce el P2002 al duplicado que corresponde (estándar §8.1). */
function traducirDuplicado(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    return new MarcaNombreDuplicadoError();
  }
  return error;
}

@Injectable()
export class MarcaPrismaRepository implements MarcaRepositoryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async findById(id: number): Promise<MarcaEntity | null> {
    const r = await this.db.marca.findUnique({ where: { id } });
    return r ? MarcaPrismaMapper.toDomain(r) : null;
  }

  async create(entity: MarcaEntity): Promise<MarcaEntity> {
    try {
      const r = await this.db.marca.create({
        data: MarcaPrismaMapper.toCreatePersistence(entity),
      });
      return MarcaPrismaMapper.toDomain(r);
    } catch (error) {
      throw traducirDuplicado(error);
    }
  }

  async update(entity: MarcaEntity, leidaEn: Date): Promise<MarcaEntity> {
    try {
      const { count } = await this.db.marca.updateMany({
        where: { id: entity.id!, actualizadoEn: leidaEn },
        data: MarcaPrismaMapper.toUpdatePersistence(entity),
      });
      if (count !== 1) throw new MarcaModificadaError();
    } catch (error) {
      throw traducirDuplicado(error);
    }
    return (await this.findById(entity.id!))!;
  }
}
