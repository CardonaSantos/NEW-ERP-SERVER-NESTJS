import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { ProductoVarianteEntity } from '../../domain/entities/producto-variante.entity';
import {
  VarianteCodigoDuplicadoError,
  VarianteModificadaError,
  VarianteReferenciaInvalidaError,
  VarianteSkuDuplicadoError,
} from '../../domain/errors/producto-variante.errors';
import { ProductoVarianteRepositoryPort } from '../../domain/ports/producto-variante-repository.port';
import { ProductoVariantePrismaMapper } from './producto-variante-prisma.mapper';

/** Traduce P2002 (SKU o código) y P2003 (estándar §8.1). */
function traducir(error: unknown): unknown {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      const campos = String(error.meta?.target ?? '');
      return campos.includes('sku')
        ? new VarianteSkuDuplicadoError()
        : new VarianteCodigoDuplicadoError();
    }
    if (error.code === 'P2003') return new VarianteReferenciaInvalidaError();
  }
  return error;
}

@Injectable()
export class ProductoVariantePrismaRepository
  implements ProductoVarianteRepositoryPort
{
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async findById(id: number): Promise<ProductoVarianteEntity | null> {
    const r = await this.db.productoVariante.findUnique({
      where: { id },
      include: { codigos: { orderBy: { id: 'asc' } } },
    });
    return r ? ProductoVariantePrismaMapper.toDomain(r) : null;
  }

  async create(
    entity: ProductoVarianteEntity,
  ): Promise<ProductoVarianteEntity> {
    try {
      const r = await this.db.productoVariante.create({
        data: {
          ...ProductoVariantePrismaMapper.toCreatePersistence(entity),
          codigos: { create: ProductoVariantePrismaMapper.codigosData(entity) },
        },
        include: { codigos: { orderBy: { id: 'asc' } } },
      });
      return ProductoVariantePrismaMapper.toDomain(r);
    } catch (error) {
      throw traducir(error);
    }
  }

  async update(
    entity: ProductoVarianteEntity,
    leidaEn: Date,
  ): Promise<ProductoVarianteEntity> {
    const id = entity.id!;
    try {
      const { count } = await this.db.productoVariante.updateMany({
        where: { id, actualizadoEn: leidaEn },
        data: ProductoVariantePrismaMapper.toUpdatePersistence(entity),
      });
      if (count !== 1) throw new VarianteModificadaError();

      // Reemplaza el conjunto: borra los que ya no están y deja los demás.
      const codigos = ProductoVariantePrismaMapper.codigosData(entity);
      await this.db.varianteCodigo.deleteMany({ where: { varianteId: id } });
      if (codigos.length > 0) {
        await this.db.varianteCodigo.createMany({
          data: codigos.map((c) => ({ ...c, varianteId: id })),
        });
      }
    } catch (error) {
      throw traducir(error);
    }
    return (await this.findById(id))!;
  }
}
