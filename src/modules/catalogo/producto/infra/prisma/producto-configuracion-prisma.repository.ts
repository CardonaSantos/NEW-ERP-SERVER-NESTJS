import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { ProductoConfiguracionReferenciaInvalidaError } from '../../domain/errors/producto.errors';
import {
  ProductoConfiguracionRepositoryPort,
  ValorParaMatriz,
} from '../../domain/ports/producto-configuracion-repository.port';
import {
  AtributoDelProducto,
  Componente,
  ImagenDeProducto,
  llaveDeCombinacion,
  UnidadAlterna,
  ValorDeVariante,
} from '../../domain/policies/configuracion-producto.policy';

/** Traduce P2003 (una referencia no existe) según el estándar §8.1. */
async function conReferencias<T>(operacion: () => Promise<T>): Promise<T> {
  try {
    return await operacion();
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2003'
    ) {
      throw new ProductoConfiguracionReferenciaInvalidaError();
    }
    throw error;
  }
}

@Injectable()
export class ProductoConfiguracionPrismaRepository
  implements ProductoConfiguracionRepositoryPort
{
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  reemplazarEtiquetas(productoId: number, etiquetaIds: number[]) {
    return conReferencias(async () => {
      await this.db.productoEtiqueta.deleteMany({ where: { productoId } });
      await this.db.productoEtiqueta.createMany({
        data: etiquetaIds.map((etiquetaId) => ({ productoId, etiquetaId })),
      });
    });
  }

  reemplazarImagenes(productoId: number, items: ImagenDeProducto[]) {
    return conReferencias(async () => {
      await this.db.productoImagen.deleteMany({ where: { productoId } });
      await this.db.productoImagen.createMany({
        data: items.map((i) => ({ productoId, ...i })),
      });
    });
  }

  async archivoIdsDeImagenes(productoId: number) {
    const filas = await this.db.productoImagen.findMany({
      where: { productoId },
      select: { archivoId: true },
    });
    return filas.map((f) => f.archivoId);
  }

  reemplazarUnidades(productoId: number, items: UnidadAlterna[]) {
    return conReferencias(async () => {
      await this.db.productoUnidad.deleteMany({ where: { productoId } });
      await this.db.productoUnidad.createMany({
        data: items.map((i) => ({ productoId, ...i })),
      });
    });
  }

  reemplazarAtributos(productoId: number, items: AtributoDelProducto[]) {
    return conReferencias(async () => {
      await this.db.productoAtributo.deleteMany({ where: { productoId } });
      await this.db.productoAtributo.createMany({
        data: items.map((i) => ({ productoId, ...i })),
      });
    });
  }

  reemplazarComponentes(productoId: number, items: Componente[]) {
    return conReferencias(async () => {
      await this.db.productoComponente.deleteMany({
        where: { kitProductoId: productoId },
      });
      await this.db.productoComponente.createMany({
        data: items.map((i) => ({
          kitProductoId: productoId,
          componenteVarianteId: i.varianteId,
          unidadId: i.unidadId,
          cantidad: i.cantidad,
        })),
      });
    });
  }

  reemplazarValoresVariante(varianteId: number, items: ValorDeVariante[]) {
    return conReferencias(async () => {
      await this.db.varianteAtributoValor.deleteMany({ where: { varianteId } });
      await this.db.varianteAtributoValor.createMany({
        data: items.map((i) => ({ varianteId, ...i })),
      });
    });
  }

  async atributoIdsDelProducto(productoId: number): Promise<number[]> {
    const filas = await this.db.productoAtributo.findMany({
      where: { productoId },
      select: { atributoId: true },
    });
    return filas.map((f) => f.atributoId);
  }

  async atributoIdsUsadosPorVariantes(productoId: number): Promise<number[]> {
    const filas = await this.db.varianteAtributoValor.findMany({
      where: { variante: { productoId } },
      distinct: ['atributoId'],
      select: { atributoId: true },
    });
    return filas.map((f) => f.atributoId);
  }

  async varianteIdsDelProducto(productoId: number): Promise<number[]> {
    const filas = await this.db.productoVariante.findMany({
      where: { productoId },
      select: { id: true },
    });
    return filas.map((f) => f.id);
  }

  async combinacionesExistentes(productoId: number): Promise<string[]> {
    const variantes = await this.db.productoVariante.findMany({
      where: { productoId },
      select: {
        atributosValores: {
          select: { atributoId: true, atributoValorId: true },
        },
      },
    });
    return variantes
      .filter((v) => v.atributosValores.length > 0)
      .map((v) => llaveDeCombinacion(v.atributosValores));
  }

  valoresParaMatriz(valorIds: number[]): Promise<ValorParaMatriz[]> {
    return this.db.atributoValor.findMany({
      where: { id: { in: valorIds }, activo: true, atributo: { activo: true } },
      select: { id: true, atributoId: true, valor: true },
    });
  }

  async skuPredeterminadoDe(productoId: number): Promise<string | null> {
    const fila = await this.db.productoVariante.findFirst({
      where: { productoId, esPredeterminada: true },
      select: { sku: true },
    });
    return fila?.sku ?? null;
  }

  async copiarConfiguracion(origenId: number, destinoId: number) {
    await conReferencias(async () => {
      const [etiquetas, unidades, atributos, componentes] = await Promise.all([
        this.db.productoEtiqueta.findMany({ where: { productoId: origenId } }),
        this.db.productoUnidad.findMany({ where: { productoId: origenId } }),
        this.db.productoAtributo.findMany({ where: { productoId: origenId } }),
        this.db.productoComponente.findMany({
          where: { kitProductoId: origenId },
        }),
      ]);
      await this.db.productoEtiqueta.createMany({
        data: etiquetas.map((e) => ({ ...e, productoId: destinoId })),
      });
      await this.db.productoUnidad.createMany({
        data: unidades.map((u) => ({ ...u, productoId: destinoId })),
      });
      await this.db.productoAtributo.createMany({
        data: atributos.map((a) => ({ ...a, productoId: destinoId })),
      });
      await this.db.productoComponente.createMany({
        data: componentes.map((c) => ({ ...c, kitProductoId: destinoId })),
      });
    });
  }
}
