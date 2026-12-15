import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { ProductoEntity } from '../../domain/entities/producto.entity';
import {
  ProductoSlugDuplicadoError,
  ProductoReferenciaInvalidaError,
  ProductoModificadoError,
} from '../../domain/errors/producto.errors';
import { ProductoRepositoryPort } from '../../domain/ports/producto-repository.port';
import { ProductoPrismaMapper } from './producto-prisma.mapper';

/** Traduce el P2002 al duplicado que corresponde (estándar §8.1). */
function traducirDuplicado(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    return new ProductoSlugDuplicadoError();
  }
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2003'
  ) {
    return new ProductoReferenciaInvalidaError();
  }
  return error;
}

@Injectable()
export class ProductoPrismaRepository implements ProductoRepositoryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async findById(id: number): Promise<ProductoEntity | null> {
    const r = await this.db.producto.findUnique({ where: { id } });
    return r ? ProductoPrismaMapper.toDomain(r) : null;
  }

  async create(entity: ProductoEntity): Promise<ProductoEntity> {
    try {
      const r = await this.db.producto.create({
        data: ProductoPrismaMapper.toCreatePersistence(entity),
      });
      return ProductoPrismaMapper.toDomain(r);
    } catch (error) {
      throw traducirDuplicado(error);
    }
  }

  async update(entity: ProductoEntity, leidaEn: Date): Promise<ProductoEntity> {
    try {
      const { count } = await this.db.producto.updateMany({
        where: { id: entity.id!, actualizadoEn: leidaEn },
        data: ProductoPrismaMapper.toUpdatePersistence(entity),
      });
      if (count !== 1) throw new ProductoModificadoError();
    } catch (error) {
      throw traducirDuplicado(error);
    }
    return (await this.findById(entity.id!))!;
  }
}
