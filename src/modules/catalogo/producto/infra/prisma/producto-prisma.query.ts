import { Injectable } from '@nestjs/common';
import { Prisma, TipoProducto as TipoProductoPrisma } from '@prisma/client';

import {
  aDesplazamiento,
  crearResultadoPaginado,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';
import {
  contiene,
  idExacto,
  LIMITE_OPCIONES,
  terminosDeBusqueda,
} from 'src/common/hexagonal/busqueda';
import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import {
  ProductoDetalle,
  ProductoFiltros,
  ProductoOpcion,
  ProductoResumen,
  VarianteOpcion,
} from '../../application/queries/producto.read-model';
import { ProductoQueryPort } from '../../application/queries/producto-query.port';
import { OrdenProducto } from '../../domain/enums/orden-producto.enum';
import { TIPOPRODUCTO_DOMINIO } from './producto-prisma.mapper';
import { TIPOCODIGO_DOMINIO } from './producto-variante-prisma.mapper';

const ORDEN: Record<
  OrdenProducto,
  (dir: Prisma.SortOrder) => Prisma.ProductoOrderByWithRelationInput
> = {
  [OrdenProducto.NOMBRE]: (dir) => ({ nombre: dir }),
  [OrdenProducto.CREADO_EN]: (dir) => ({ creadoEn: dir }),
};

const NOMBRADO = { select: { id: true, nombre: true } } as const;

const SELECT = {
  id: true,
  nombre: true,
  descripcion: true,
  tipo: true,
  categoriaId: true,
  marcaId: true,
  unidadBaseId: true,
  manejaSerie: true,
  manejaLote: true,
  seVende: true,
  seCompra: true,
  garantiaDias: true,
  exentoIva: true,
  slug: true,
  activo: true,
  desactivadoEn: true,
  creadoPorId: true,
  creadoEn: true,
  actualizadoEn: true,
  categoria: NOMBRADO,
  marca: NOMBRADO,
  unidadBase: { select: { id: true, codigo: true, nombre: true } },
  variantes: {
    where: { esPredeterminada: true },
    take: 1,
    select: { sku: true },
  },
  imagenes: {
    where: { esPrincipal: true },
    take: 1,
    select: { archivoId: true },
  },
  _count: { select: { variantes: true } },
} satisfies Prisma.ProductoSelect;

const SELECT_DETALLE = {
  ...SELECT,
  creadoPor: NOMBRADO,
  imagenes: {
    orderBy: [{ orden: 'asc' }, { id: 'asc' }],
    select: {
      id: true,
      archivoId: true,
      varianteId: true,
      orden: true,
      esPrincipal: true,
      altTexto: true,
    },
  },
  etiquetas: {
    orderBy: { etiqueta: { nombre: 'asc' } },
    select: { etiqueta: { select: { id: true, nombre: true } } },
  },
  unidades: {
    orderBy: { unidadId: 'asc' },
    select: {
      factor: true,
      unidad: { select: { id: true, codigo: true, nombre: true } },
    },
  },
  atributos: {
    orderBy: [{ orden: 'asc' }, { atributoId: 'asc' }],
    select: {
      orden: true,
      atributo: { select: { id: true, nombre: true } },
    },
  },
  componentes: {
    orderBy: { componenteVarianteId: 'asc' },
    select: {
      cantidad: true,
      unidad: { select: { id: true, codigo: true } },
      componente: {
        select: {
          id: true,
          productoId: true,
          sku: true,
          nombre: true,
          producto: { select: { nombre: true } },
        },
      },
    },
  },
  variantes: {
    orderBy: [{ esPredeterminada: 'desc' }, { orden: 'asc' }, { id: 'asc' }],
    select: {
      id: true,
      sku: true,
      nombre: true,
      esPredeterminada: true,
      pesoGramos: true,
      largoCm: true,
      anchoCm: true,
      altoCm: true,
      orden: true,
      activa: true,
      codigos: {
        orderBy: { id: 'asc' },
        select: { codigo: true, tipo: true, unidadId: true },
      },
      atributosValores: {
        orderBy: { atributoId: 'asc' },
        select: {
          atributo: { select: { id: true, nombre: true } },
          valor: { select: { id: true, valor: true, codigoColor: true } },
        },
      },
    },
  },
} satisfies Prisma.ProductoSelect;

const aResumen = (
  f: Prisma.ProductoGetPayload<{ select: typeof SELECT }>,
): ProductoResumen => {
  const { variantes, _count, imagenes, ...base } = f;
  return {
    ...base,
    imagenPrincipalArchivoId: imagenes[0]?.archivoId ?? null,
    tipo: TIPOPRODUCTO_DOMINIO[f.tipo],
    skuPrincipal: variantes[0]?.sku ?? null,
    totalVariantes: _count.variantes,
  };
};

const aDetalle = (
  f: Prisma.ProductoGetPayload<{ select: typeof SELECT_DETALLE }>,
): ProductoDetalle => {
  const {
    variantes,
    creadoPor,
    etiquetas,
    unidades,
    atributos,
    componentes,
    imagenes,
    ...base
  } = f;
  const predeterminada = variantes.find((v) => v.esPredeterminada);
  return {
    ...aResumen({
      ...base,
      variantes: predeterminada ? [{ sku: predeterminada.sku }] : [],
      imagenes: imagenes.filter((i) => i.esPrincipal).slice(0, 1),
    }),
    imagenes,
    creadoPor,
    etiquetas: etiquetas.map((e) => e.etiqueta),
    unidadesAlternas: unidades.map((u) => ({
      unidad: u.unidad,
      factor: u.factor.toNumber(),
    })),
    atributos: atributos.map((a) => ({ ...a.atributo, orden: a.orden })),
    componentes: componentes.map((c) => ({
      varianteId: c.componente.id,
      productoId: c.componente.productoId,
      sku: c.componente.sku,
      nombre: c.componente.nombre
        ? `${c.componente.producto.nombre} — ${c.componente.nombre}`
        : c.componente.producto.nombre,
      unidad: c.unidad,
      cantidad: c.cantidad.toNumber(),
    })),
    variantes: variantes.map(({ atributosValores, ...v }) => ({
      ...v,
      valores: atributosValores.map((x) => ({
        atributoId: x.atributo.id,
        atributo: x.atributo.nombre,
        valorId: x.valor.id,
        valor: x.valor.valor,
        codigoColor: x.valor.codigoColor,
      })),
      largoCm: v.largoCm?.toNumber() ?? null,
      anchoCm: v.anchoCm?.toNumber() ?? null,
      altoCm: v.altoCm?.toNumber() ?? null,
      codigos: v.codigos.map((c) => ({
        ...c,
        tipo: TIPOCODIGO_DOMINIO[c.tipo],
      })),
    })),
  };
};

@Injectable()
export class ProductoPrismaQuery implements ProductoQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async findMany(
    filtros: ProductoFiltros,
  ): Promise<ResultadoPaginado<ProductoResumen>> {
    const where = this.construirWhere(filtros);

    const [filas, total] = await this.transaccional.ejecutar(async () => {
      const db = this.transaccional.cliente;
      return Promise.all([
        db.producto.findMany({
          where,
          orderBy: [ORDEN[filtros.sortBy](filtros.sortDir), { id: 'asc' }],
          ...aDesplazamiento(filtros),
          select: SELECT,
        }),
        db.producto.count({ where }),
      ]);
    });

    return crearResultadoPaginado(filas.map(aResumen), total, filtros);
  }

  async findOpciones(search: string | null): Promise<ProductoOpcion[]> {
    const filas = await this.transaccional.cliente.producto.findMany({
      where: { activo: true, AND: this.porTerminos(search) },
      orderBy: [{ nombre: 'asc' }, { id: 'asc' }],
      take: LIMITE_OPCIONES,
      select: {
        id: true,
        nombre: true,
        variantes: {
          where: { esPredeterminada: true },
          take: 1,
          select: { sku: true },
        },
      },
    });
    return filas.map((f) => ({
      id: f.id,
      nombre: f.nombre,
      skuPrincipal: f.variantes[0]?.sku ?? null,
    }));
  }

  async findVarianteOpciones(
    search: string | null,
    soloVendibles: boolean | null,
    soloComprables: boolean | null,
  ): Promise<VarianteOpcion[]> {
    const filas = await this.transaccional.cliente.productoVariante.findMany({
      where: {
        activa: true,
        producto: {
          activo: true,
          ...(soloVendibles ? { seVende: true } : {}),
          ...(soloComprables ? { seCompra: true } : {}),
        },
        AND: terminosDeBusqueda(search).map((t) => ({
          OR: [
            { sku: contiene(t) },
            { nombre: contiene(t) },
            { producto: { nombre: contiene(t) } },
            { codigos: { some: { codigo: contiene(t) } } },
          ],
        })),
      },
      orderBy: [
        { producto: { nombre: 'asc' } },
        { orden: 'asc' },
        { id: 'asc' },
      ],
      take: LIMITE_OPCIONES,
      select: {
        id: true,
        productoId: true,
        sku: true,
        nombre: true,
        esPredeterminada: true,
        producto: {
          select: {
            nombre: true,
            unidadBase: { select: { id: true, codigo: true } },
          },
        },
        codigos: {
          where: { tipo: 'BARRAS' },
          orderBy: { id: 'asc' },
          take: 1,
          select: { codigo: true },
        },
      },
    });
    return filas.map((f) => ({
      varianteId: f.id,
      productoId: f.productoId,
      sku: f.sku,
      nombre: f.nombre
        ? `${f.producto.nombre} — ${f.nombre}`
        : f.producto.nombre,
      esPredeterminada: f.esPredeterminada,
      unidadBase: f.producto.unidadBase,
      codigoBarras: f.codigos[0]?.codigo ?? null,
    }));
  }

  /** Cada palabra buscada debe aparecer en el nombre, en un SKU o en un código. */
  private porTerminos(search: string | null): Prisma.ProductoWhereInput[] {
    return terminosDeBusqueda(search).map((t) => ({
      OR: [
        { nombre: contiene(t) },
        {
          variantes: {
            some: {
              OR: [
                { sku: contiene(t) },
                { codigos: { some: { codigo: contiene(t) } } },
              ],
            },
          },
        },
        ...idExacto(t),
      ],
    }));
  }

  async findDetail(id: number): Promise<ProductoDetalle | null> {
    const fila = await this.transaccional.cliente.producto.findUnique({
      where: { id },
      select: SELECT_DETALLE,
    });
    return fila ? aDetalle(fila) : null;
  }

  contarDisponibles(ids: number[]): Promise<number> {
    return this.transaccional.cliente.producto.count({
      where: { id: { in: ids }, activo: true },
    });
  }

  private construirWhere(f: ProductoFiltros): Prisma.ProductoWhereInput {
    return {
      ...(f.activo !== null ? { activo: f.activo } : {}),
      ...(f.categoriaId !== null ? { categoriaId: f.categoriaId } : {}),
      ...(f.marcaId !== null ? { marcaId: f.marcaId } : {}),
      ...(f.tipo !== null ? { tipo: f.tipo as TipoProductoPrisma } : {}),
      AND: this.porTerminos(f.search),
    };
  }
}
