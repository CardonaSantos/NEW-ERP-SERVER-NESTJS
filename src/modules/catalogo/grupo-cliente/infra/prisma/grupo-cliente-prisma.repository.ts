import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { GrupoClienteEntity } from '../../domain/entities/grupo-cliente.entity';
import {
  GrupoClienteNombreDuplicadoError,
  GrupoClienteModificadoError,
} from '../../domain/errors/grupo-cliente.errors';
import { GrupoClienteRepositoryPort } from '../../domain/ports/grupo-cliente-repository.port';
import { GrupoClientePrismaMapper } from './grupo-cliente-prisma.mapper';

/** Traduce el P2002 al duplicado que corresponde (estándar §8.1). */
function traducirDuplicado(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    return new GrupoClienteNombreDuplicadoError();
  }
  return error;
}

@Injectable()
export class GrupoClientePrismaRepository
  implements GrupoClienteRepositoryPort
{
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async findById(id: number): Promise<GrupoClienteEntity | null> {
    const r = await this.db.grupoCliente.findUnique({ where: { id } });
    return r ? GrupoClientePrismaMapper.toDomain(r) : null;
  }

  async create(entity: GrupoClienteEntity): Promise<GrupoClienteEntity> {
    try {
      const r = await this.db.grupoCliente.create({
        data: GrupoClientePrismaMapper.toCreatePersistence(entity),
      });
      return GrupoClientePrismaMapper.toDomain(r);
    } catch (error) {
      throw traducirDuplicado(error);
    }
  }

  async update(
    entity: GrupoClienteEntity,
    leidaEn: Date,
  ): Promise<GrupoClienteEntity> {
    try {
      const { count } = await this.db.grupoCliente.updateMany({
        where: { id: entity.id!, actualizadoEn: leidaEn },
        data: GrupoClientePrismaMapper.toUpdatePersistence(entity),
      });
      if (count !== 1) throw new GrupoClienteModificadoError();
    } catch (error) {
      throw traducirDuplicado(error);
    }
    return (await this.findById(entity.id!))!;
  }
}
