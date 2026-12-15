import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { ClienteEntity } from '../../domain/entities/cliente.entity';
import {
  ClienteReferenciaInvalidaError,
  ClienteModificadoError,
} from '../../domain/errors/cliente.errors';
import { ClienteRepositoryPort } from '../../domain/ports/cliente-repository.port';
import { ClientePrismaMapper } from './cliente-prisma.mapper';

/** Traduce el P2002 al duplicado que corresponde (estándar §8.1). */
function traducirDuplicado(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    return error;
  }
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2003'
  ) {
    return new ClienteReferenciaInvalidaError();
  }
  return error;
}

@Injectable()
export class ClientePrismaRepository implements ClienteRepositoryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async findById(id: number): Promise<ClienteEntity | null> {
    const r = await this.db.cliente.findUnique({ where: { id } });
    return r ? ClientePrismaMapper.toDomain(r) : null;
  }

  async create(entity: ClienteEntity): Promise<ClienteEntity> {
    try {
      const r = await this.db.cliente.create({
        data: ClientePrismaMapper.toCreatePersistence(entity),
      });
      return ClientePrismaMapper.toDomain(r);
    } catch (error) {
      throw traducirDuplicado(error);
    }
  }

  async update(entity: ClienteEntity, leidaEn: Date): Promise<ClienteEntity> {
    try {
      const { count } = await this.db.cliente.updateMany({
        where: { id: entity.id!, actualizadoEn: leidaEn },
        data: ClientePrismaMapper.toUpdatePersistence(entity),
      });
      if (count !== 1) throw new ClienteModificadoError();
    } catch (error) {
      throw traducirDuplicado(error);
    }
    return (await this.findById(entity.id!))!;
  }
}
