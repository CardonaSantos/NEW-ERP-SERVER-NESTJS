import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';
import { PrismaService } from 'src/prisma/prisma.service';

import { ProductoVarianteEntity } from './producto/domain/entities/producto-variante.entity';
import {
  VarianteCodigoDuplicadoError,
  VarianteSkuDuplicadoError,
} from './producto/domain/errors/producto-variante.errors';
import { ProductoVariantePrismaRepository } from './producto/infra/prisma/producto-variante-prisma.repository';
import { ProductoPrismaQuery } from './producto/infra/prisma/producto-prisma.query';
import { ClientePrismaQuery } from './cliente/infra/prisma/cliente-prisma.query';
import { ProveedorPrismaQuery } from './proveedor/infra/prisma/proveedor-prisma.query';
import { CategoriaPrismaQuery } from './categoria/infra/prisma/categoria-prisma.query';
import { CategoriaEntity } from './categoria/domain/entities/categoria.entity';
import {
  CategoriaNombreDuplicadoError,
  CategoriaReferenciaInvalidaError,
  CategoriaSlugDuplicadoError,
} from './categoria/domain/errors/categoria.errors';
import { CategoriaPrismaRepository } from './categoria/infra/prisma/categoria-prisma.repository';

/*
 * Contra Postgres con migraciones y semilla aplicadas (`npm run test:int`).
 * Cada prueba corre dentro de una transacción que se deshace al final.
 * Un error de Postgres aborta la transacción, por eso cada violación va en
 * su propia prueba y es lo último que se ejecuta en ella.
 */

class Deshacer extends Error {}

const prisma = new PrismaService();
const transaccional = new PrismaTransaccional(prisma);
const variantes = new ProductoVariantePrismaRepository(transaccional);
const categorias = new CategoriaPrismaRepository(transaccional);
const consultasCliente = new ClientePrismaQuery(transaccional);
const consultasProveedor = new ProveedorPrismaQuery(transaccional);
const consultasCategoria = new CategoriaPrismaQuery(transaccional);
const consultasProducto = new ProductoPrismaQuery(transaccional);
const AHORA = new Date();

async function enTransaccion(prueba: () => Promise<void>): Promise<void> {
  await transaccional
    .ejecutar(async () => {
      await prueba();
      throw new Deshacer();
    })
    .catch((e) => {
      if (!(e instanceof Deshacer)) throw e;
    });
}

const db = () => transaccional.cliente;
const digitos = (n: number) =>
  String(Math.floor(Math.random() * 10 ** n)).padStart(n, '1');
const sufijo = () => `${Date.now()}${Math.floor(Math.random() * 100000)}`;

async function producto(datos: Record<string, unknown> = {}) {
  const unidad = await db().unidadMedida.findFirstOrThrow();
  const categoria = await db().categoria.create({
    data: { nombre: `Cat ${sufijo()}`, slug: `cat-${sufijo()}` },
  });
  return db().producto.create({
    data: {
      nombre: `Prod ${sufijo()}`,
      categoriaId: categoria.id,
      unidadBaseId: unidad.id,
      ...datos,
    },
  });
}

const variante = (productoId: number, extra = {}) =>
  ProductoVarianteEntity.create(
    { productoId, sku: `SKU-${sufijo()}`, ...extra },
    AHORA,
  );

describe('Catálogo contra Postgres', () => {
  afterAll(() => prisma.$disconnect());

  describe('Producto', () => {
    it('rechaza un servicio con serie o lote (CHECK)', () =>
      enTransaccion(async () => {
        await expect(
          producto({ tipo: 'SERVICIO', manejaSerie: true }),
        ).rejects.toThrow();
      }));

    it('rechaza un producto que no se vende ni se compra (CHECK)', () =>
      enTransaccion(async () => {
        await expect(
          producto({ seVende: false, seCompra: false }),
        ).rejects.toThrow();
      }));

    it('rechaza activo con fecha de desactivación incoherente (CHECK)', () =>
      enTransaccion(async () => {
        await expect(
          producto({ activo: true, desactivadoEn: new Date() }),
        ).rejects.toThrow();
      }));

    it('solo permite una variante predeterminada (índice parcial)', () =>
      enTransaccion(async () => {
        const p = await producto();
        await variantes.create(variante(p.id, { esPredeterminada: true }));
        await expect(
          variantes.create(variante(p.id, { esPredeterminada: true })),
        ).rejects.toThrow();
      }));
  });

  describe('Consultas de producto', () => {
    const filtros = {
      page: 1,
      limit: 10,
      search: null,
      activo: null,
      categoriaId: null,
      marcaId: null,
      tipo: null,
      sortBy: 'nombre',
      sortDir: 'asc',
    } as unknown as Parameters<typeof consultasProducto.findMany>[0];

    it('el detalle trae categoría, unidad, SKU y variantes ya resueltos', () =>
      enTransaccion(async () => {
        const p = await producto();
        await variantes.create(
          variante(p.id, {
            sku: 'DET-1',
            esPredeterminada: true,
            codigos: [{ codigo: '7777' }],
          }),
        );

        const d = (await consultasProducto.findDetail(p.id))!;

        expect(d.categoria.id).toBe(p.categoriaId);
        expect(d.unidadBase.codigo).toBeTruthy();
        expect(d.skuPrincipal).toBe('DET-1');
        expect(d.totalVariantes).toBe(1);
        expect(d.variantes[0].codigos[0].codigo).toBe('7777');
      }));

    it('el listado busca por varias palabras, SKU o código', () =>
      enTransaccion(async () => {
        const tag = sufijo();
        const p = await producto({ nombre: `Martillo de uña ${tag}` });
        await variantes.create(
          variante(p.id, {
            sku: `MAR-${tag}`,
            esPredeterminada: true,
            codigos: [{ codigo: `BAR${tag}` }],
          }),
        );

        for (const search of [
          `uña martillo ${tag}`,
          `MAR-${tag}`,
          `bar${tag}`,
        ]) {
          const r = await consultasProducto.findMany({ ...filtros, search });
          expect(r.items.map((x) => x.id)).toEqual([p.id]);
        }
        const nada = await consultasProducto.findMany({
          ...filtros,
          search: `martillo zzz${tag}`,
        });
        expect(nada.items).toEqual([]);
      }));

    it('las opciones de variante traen nombre compuesto y código de barras', () =>
      enTransaccion(async () => {
        const tag = sufijo();
        const p = await producto({ nombre: `Camisa ${tag}` });
        await variantes.create(
          variante(p.id, {
            sku: `CAM-M-${tag}`,
            nombre: 'M / Negro',
            codigos: [{ codigo: `C${tag}` }],
          }),
        );

        const [o] = await consultasProducto.findVarianteOpciones(
          `camisa ${tag}`,
          null,
          null,
        );

        expect(o.nombre).toBe(`Camisa ${tag} — M / Negro`);
        expect(o.codigoBarras).toBe(`C${tag}`);
        expect(o.unidadBase.codigo).toBeTruthy();
      }));
  });

  describe('Variantes', () => {
    it('crea con sus códigos y los lee de vuelta', () =>
      enTransaccion(async () => {
        const p = await producto();
        const creada = await variantes.create(
          variante(p.id, {
            codigos: [
              { codigo: ` 7501 0001 ` },
              { codigo: 'ALT-1', tipo: 'ALTERNO' },
            ],
          }),
        );

        const leida = (await variantes.findById(creada.id!))!.toPrimitives();
        expect(leida.codigos.map((c) => c.codigo).sort()).toEqual([
          '75010001',
          'ALT-1',
        ]);
      }));

    it('actualizar reemplaza el conjunto de códigos', () =>
      enTransaccion(async () => {
        const p = await producto();
        const creada = await variantes.create(
          variante(p.id, { codigos: [{ codigo: 'A1' }, { codigo: 'A2' }] }),
        );

        const e = (await variantes.findById(creada.id!))!;
        const leidaEn = e.actualizadoEn;
        e.actualizar(
          { codigos: [{ codigo: 'A2' }, { codigo: 'A3' }] },
          new Date(AHORA.getTime() + 1000),
        );
        await variantes.update(e, leidaEn);

        const leida = (await variantes.findById(creada.id!))!.toPrimitives();
        expect(leida.codigos.map((c) => c.codigo).sort()).toEqual(['A2', 'A3']);
      }));

    it('traduce el SKU repetido', () =>
      enTransaccion(async () => {
        const p = await producto();
        await variantes.create(variante(p.id, { sku: 'DUP-1' }));
        await expect(
          variantes.create(variante(p.id, { sku: 'DUP-1' })),
        ).rejects.toBeInstanceOf(VarianteSkuDuplicadoError);
      }));

    it('traduce el código repetido en otra variante', () =>
      enTransaccion(async () => {
        const p = await producto();
        await variantes.create(
          variante(p.id, { codigos: [{ codigo: 'X-9' }] }),
        );
        await expect(
          variantes.create(variante(p.id, { codigos: [{ codigo: 'X-9' }] })),
        ).rejects.toBeInstanceOf(VarianteCodigoDuplicadoError);
      }));
  });

  describe('Categorías', () => {
    it('traduce el nombre repetido entre categorías de primer nivel', () =>
      enTransaccion(async () => {
        const nombre = `Raiz ${sufijo()}`;
        await categorias.create(
          CategoriaEntity.create({ nombre, slug: `a-${sufijo()}` }, AHORA),
        );
        await expect(
          categorias.create(
            CategoriaEntity.create({ nombre, slug: `b-${sufijo()}` }, AHORA),
          ),
        ).rejects.toBeInstanceOf(CategoriaNombreDuplicadoError);
      }));

    it('traduce el slug repetido', () =>
      enTransaccion(async () => {
        const slug = `s-${sufijo()}`;
        await categorias.create(
          CategoriaEntity.create({ nombre: `Uno ${sufijo()}`, slug }, AHORA),
        );
        await expect(
          categorias.create(
            CategoriaEntity.create({ nombre: `Dos ${sufijo()}`, slug }, AHORA),
          ),
        ).rejects.toBeInstanceOf(CategoriaSlugDuplicadoError);
      }));

    it('traduce el padre inexistente', () =>
      enTransaccion(async () => {
        await expect(
          categorias.create(
            CategoriaEntity.create(
              { nombre: `Hija ${sufijo()}`, padreId: 2_000_000_000 },
              AHORA,
            ),
          ),
        ).rejects.toBeInstanceOf(CategoriaReferenciaInvalidaError);
      }));

    it('cuenta las hijas activas', () =>
      enTransaccion(async () => {
        const madre = await categorias.create(
          CategoriaEntity.create({ nombre: `Madre ${sufijo()}` }, AHORA),
        );
        await categorias.create(
          CategoriaEntity.create(
            { nombre: `Hija ${sufijo()}`, padreId: madre.id },
            AHORA,
          ),
        );
        expect(await categorias.contarHijasActivas(madre.id!)).toBe(1);
      }));
  });

  describe('Proveedor', () => {
    const base = () => ({ razonSocial: `Prov ${sufijo()}` });

    it('acepta un proveedor local con NIT', () =>
      enTransaccion(async () => {
        await expect(
          db().proveedor.create({ data: { ...base(), nit: '1234567' } }),
        ).resolves.toBeDefined();
      }));

    it('rechaza un local sin NIT (CHECK)', () =>
      enTransaccion(async () => {
        await expect(db().proveedor.create({ data: base() })).rejects.toThrow();
      }));

    it('acepta un extranjero con país y sin NIT', () =>
      enTransaccion(async () => {
        await expect(
          db().proveedor.create({
            data: {
              ...base(),
              esExtranjero: true,
              pais: 'US',
              idTributarioExterno: 'EIN-1',
            },
          }),
        ).resolves.toBeDefined();
      }));

    it('rechaza un extranjero con NIT (CHECK)', () =>
      enTransaccion(async () => {
        await expect(
          db().proveedor.create({
            data: { ...base(), esExtranjero: true, pais: 'US', nit: '1234567' },
          }),
        ).rejects.toThrow();
      }));
  });

  describe('Cliente', () => {
    const base = () => ({ nombre: `Cliente ${sufijo()}` });

    it('solo permite un documento fiscal por cliente (índice parcial)', () =>
      enTransaccion(async () => {
        const c = await db().cliente.create({ data: base() });
        await db().clienteDocumento.create({
          data: {
            clienteId: c.id,
            tipo: 'NIT',
            numero: digitos(9),
            esFiscal: true,
          },
        });
        await expect(
          db().clienteDocumento.create({
            data: {
              clienteId: c.id,
              tipo: 'CUI',
              numero: digitos(13),
              esFiscal: true,
            },
          }),
        ).rejects.toThrow();
      }));

    it('rechaza un NIT mal formado (CHECK)', () =>
      enTransaccion(async () => {
        const c = await db().cliente.create({ data: base() });
        await expect(
          db().clienteDocumento.create({
            data: { clienteId: c.id, tipo: 'NIT', numero: 'ABC' },
          }),
        ).rejects.toThrow();
      }));

    it('no repite el mismo documento en dos clientes', () =>
      enTransaccion(async () => {
        const numero = digitos(9);
        const a = await db().cliente.create({ data: base() });
        const b = await db().cliente.create({ data: base() });
        await db().clienteDocumento.create({
          data: { clienteId: a.id, tipo: 'NIT', numero },
        });
        await expect(
          db().clienteDocumento.create({
            data: { clienteId: b.id, tipo: 'NIT', numero },
          }),
        ).rejects.toThrow();
      }));
  });

  describe('Consultas enriquecidas', () => {
    it('el cliente trae grupo, documento fiscal, contacto principal y direcciones con su municipio', () =>
      enTransaccion(async () => {
        const tag = sufijo();
        const grupo = await db().grupoCliente.create({
          data: { nombre: `Mayoristas ${tag}` },
        });
        const muni = await db().municipio.findFirstOrThrow();
        const c = await db().cliente.create({
          data: { nombre: `Cliente ${tag}`, grupoClienteId: grupo.id },
        });
        const numero = digitos(9);
        await db().clienteDocumento.create({
          data: { clienteId: c.id, tipo: 'NIT', numero, esFiscal: true },
        });
        await db().clienteContacto.create({
          data: { clienteId: c.id, nombre: 'Ana', esPrincipal: true },
        });
        await db().clienteDireccion.create({
          data: {
            clienteId: c.id,
            direccion: 'Zona 1',
            departamentoId: muni.departamentoId,
            municipioId: muni.id,
            esPrincipal: true,
          },
        });

        const d = (await consultasCliente.findDetail(c.id))!;
        expect(d.grupo).toEqual({ id: grupo.id, nombre: `Mayoristas ${tag}` });
        expect(d.documentoFiscal?.numero).toBe(numero);
        expect(d.contactoPrincipal?.nombre).toBe('Ana');
        expect(d.direcciones[0].municipio?.nombre).toBe(muni.nombre);

        const [o] = await consultasCliente.findOpciones(`cliente ${tag}`);
        expect(o.documentoFiscal).toBe(numero);

        const r = await consultasCliente.findMany({
          page: 1,
          limit: 10,
          search: numero,
          activo: null,
          grupoClienteId: grupo.id,
          tipoPersona: null,
          esAgenteRetenedor: null,
          sortBy: 'nombre',
          sortDir: 'asc',
        } as unknown as Parameters<typeof consultasCliente.findMany>[0]);
        expect(r.items.map((x) => x.id)).toEqual([c.id]);
      }));

    it('el proveedor trae afiliación IVA y se filtra por extranjero', () =>
      enTransaccion(async () => {
        const tag = sufijo();
        const afi = await db().afiliacionIva.findFirstOrThrow();
        const p = await db().proveedor.create({
          data: {
            razonSocial: `Prov ${tag}`,
            esExtranjero: true,
            pais: 'US',
            afiliacionIvaCodigo: afi.codigo,
          },
        });

        const d = (await consultasProveedor.findDetail(p.id))!;
        expect(d.afiliacionIva).toEqual({
          codigo: afi.codigo,
          nombre: afi.nombre,
        });

        const r = await consultasProveedor.findMany({
          page: 1,
          limit: 10,
          search: `prov ${tag}`,
          activo: null,
          esExtranjero: false,
          afiliacionIvaCodigo: null,
          sortBy: 'razonSocial',
          sortDir: 'asc',
        } as unknown as Parameters<typeof consultasProveedor.findMany>[0]);
        expect(r.items).toEqual([]);

        const [o] = await consultasProveedor.findOpciones(`prov ${tag}`);
        expect(o).toMatchObject({
          id: p.id,
          nombre: `Prov ${tag}`,
          esExtranjero: true,
        });
      }));

    it('la categoría trae su padre y los conteos', () =>
      enTransaccion(async () => {
        const madre = await categorias.create(
          CategoriaEntity.create({ nombre: `Madre ${sufijo()}` }, AHORA),
        );
        const hija = await categorias.create(
          CategoriaEntity.create(
            { nombre: `Hija ${sufijo()}`, padreId: madre.id },
            AHORA,
          ),
        );

        const m = (await consultasCategoria.findDetail(madre.id!))!;
        const h = (await consultasCategoria.findDetail(hija.id!))!;

        expect(m.totalHijas).toBe(1);
        expect(h.padre?.id).toBe(madre.id);
        expect(h.totalProductos).toBe(0);
      }));
  });
});
