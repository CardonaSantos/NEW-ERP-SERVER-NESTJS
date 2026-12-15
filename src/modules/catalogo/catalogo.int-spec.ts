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
import { GenerarVariantesMatrizUseCase } from './producto/application/use-cases/generar-variantes-matriz.use-case';
import { DuplicarProductoUseCase } from './producto/application/use-cases/duplicar-producto.use-case';
import { ReemplazarAtributosProductoUseCase } from './producto/application/use-cases/reemplazar-atributos-producto.use-case';
import { ReemplazarComponentesProductoUseCase } from './producto/application/use-cases/reemplazar-componentes-producto.use-case';
import { ProductoConfiguracionPrismaRepository } from './producto/infra/prisma/producto-configuracion-prisma.repository';
import { ProductoPrismaRepository } from './producto/infra/prisma/producto-prisma.repository';
import {
  ProductoAtributoEnUsoError,
  ProductoSoloKitError,
} from './producto/domain/errors/producto.errors';
import { ProveedorVariantePrismaRepository } from './proveedor/infra/prisma/proveedor-variante-prisma.repository';
import { ProveedorVariantePrincipalDuplicadoError } from './proveedor/domain/errors/proveedor.errors';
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
const productosRepo = new ProductoPrismaRepository(transaccional);
const configuracion = new ProductoConfiguracionPrismaRepository(transaccional);
const actor = { usuarioId: 1, ip: null, userAgent: null };
const auditoria = { registrar: () => Promise.resolve() };
const unidadDeTrabajo = { ejecutar: <T>(f: () => Promise<T>) => f() };
const reloj = { ahora: () => AHORA, fechaOperativa: () => '2026-12-15' };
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

  describe('Configuración del producto', () => {
    async function atributoConValores(nombre: string, valores: string[]) {
      const a = await db().atributo.create({ data: { nombre } });
      const vs = [];
      for (const v of valores) {
        vs.push(
          await db().atributoValor.create({
            data: { atributoId: a.id, valor: v },
          }),
        );
      }
      return { a, vs };
    }

    it('la matriz crea una variante por combinación nueva y respeta las existentes', () =>
      enTransaccion(async () => {
        const tag = sufijo();
        const p = await producto({ nombre: `Camisa ${tag}` });
        await variantes.create(
          variante(p.id, { sku: `CAM-${tag}`, esPredeterminada: true }),
        );
        const talla = await atributoConValores(`Talla ${tag}`, ['S', 'M']);
        const color = await atributoConValores(`Color ${tag}`, [
          'Negro',
          'Azul marino',
        ]);

        await new ReemplazarAtributosProductoUseCase(
          productosRepo as never,
          configuracion,
          auditoria,
          unidadDeTrabajo as never,
          reloj,
        ).execute({
          actor,
          productoId: p.id,
          atributos: [
            { atributoId: talla.a.id, orden: 0 },
            { atributoId: color.a.id, orden: 1 },
          ],
        });

        const generar = new GenerarVariantesMatrizUseCase(
          productosRepo,
          variantes,
          configuracion,
          auditoria,
          unidadDeTrabajo as never,
          reloj,
        );
        const ejes = [
          { atributoId: talla.a.id, valorIds: talla.vs.map((v) => v.id) },
          { atributoId: color.a.id, valorIds: color.vs.map((v) => v.id) },
        ];

        expect(
          await generar.execute({ actor, productoId: p.id, ejes }),
        ).toEqual({ creadas: 4, yaExistian: 0 });
        expect(
          await generar.execute({ actor, productoId: p.id, ejes }),
        ).toEqual({ creadas: 0, yaExistian: 4 });

        const d = (await consultasProducto.findDetail(p.id))!;
        expect(d.totalVariantes).toBe(5);
        const m = d.variantes.find((v) => v.nombre === 'M / Azul marino')!;
        expect(m.sku).toBe(`CAM-${tag}-M-AZULMARINO`);
        expect(m.valores.map((x) => x.valor)).toEqual(['M', 'Azul marino']);
        expect(d.atributos.map((x) => x.nombre)).toEqual([
          `Talla ${tag}`,
          `Color ${tag}`,
        ]);
      }));

    it('no deja quitar un atributo que una variante ya usa', () =>
      enTransaccion(async () => {
        const tag = sufijo();
        const p = await producto();
        const v = await variantes.create(
          variante(p.id, { esPredeterminada: true }),
        );
        const talla = await atributoConValores(`Talla ${tag}`, ['S']);
        await configuracion.reemplazarAtributos(p.id, [
          { atributoId: talla.a.id, orden: 0 },
        ]);
        await configuracion.reemplazarValoresVariante(v.id!, [
          { atributoId: talla.a.id, atributoValorId: talla.vs[0].id },
        ]);

        const caso = new ReemplazarAtributosProductoUseCase(
          productosRepo as never,
          configuracion,
          auditoria,
          unidadDeTrabajo as never,
          reloj,
        );
        await expect(
          caso.execute({ actor, productoId: p.id, atributos: [] }),
        ).rejects.toBeInstanceOf(ProductoAtributoEnUsoError);
      }));

    it('solo un kit lleva componentes, y se leen con su nombre', () =>
      enTransaccion(async () => {
        const tag = sufijo();
        const parte = await producto({ nombre: `Parte ${tag}` });
        const pv = await variantes.create(
          variante(parte.id, { esPredeterminada: true }),
        );
        const kit = await producto({ nombre: `Kit ${tag}`, tipo: 'KIT' });
        await variantes.create(variante(kit.id, { esPredeterminada: true }));

        const caso = new ReemplazarComponentesProductoUseCase(
          productosRepo as never,
          configuracion,
          auditoria,
          unidadDeTrabajo as never,
          reloj,
        );
        await caso.execute({
          actor,
          productoId: kit.id,
          componentes: [{ varianteId: pv.id!, unidadId: null, cantidad: 3 }],
        });

        const d = (await consultasProducto.findDetail(kit.id))!;
        expect(d.componentes).toMatchObject([
          { varianteId: pv.id, nombre: `Parte ${tag}`, cantidad: 3 },
        ]);

        await expect(
          caso.execute({ actor, productoId: parte.id, componentes: [] }),
        ).rejects.toBeInstanceOf(ProductoSoloKitError);
      }));

    it('duplicar copia la ficha y la configuración, sin códigos ni slug', () =>
      enTransaccion(async () => {
        const tag = sufijo();
        const etiqueta = await db().etiqueta.create({
          data: { nombre: `Oferta ${tag}` },
        });
        const p = await producto({
          nombre: `Original ${tag}`,
          slug: `original-${tag}`,
        });
        await variantes.create(
          variante(p.id, {
            esPredeterminada: true,
            codigos: [{ codigo: `Z${tag}` }],
          }),
        );
        await configuracion.reemplazarEtiquetas(p.id, [etiqueta.id]);

        const usuario = await db().usuario.create({
          data: { correo: `u${tag}@prueba.test`, nombre: 'Prueba' },
        });
        const r = await new DuplicarProductoUseCase(
          productosRepo,
          variantes,
          configuracion,
          auditoria,
          unidadDeTrabajo as never,
          reloj,
        ).execute({
          actor: { ...actor, usuarioId: usuario.id },
          productoId: p.id,
        });

        const d = (await consultasProducto.findDetail(r.productoId))!;
        expect(d.nombre).toBe(`Original ${tag} (copia)`);
        expect(d.slug).toBeNull();
        expect(d.etiquetas.map((e) => e.nombre)).toEqual([`Oferta ${tag}`]);
        expect(d.variantes).toHaveLength(1);
        expect(d.variantes[0].codigos).toEqual([]);
      }));
  });

  describe('Variantes del proveedor', () => {
    const repo = new ProveedorVariantePrismaRepository(transaccional);

    it('reemplaza el conjunto y lo lee en el detalle del proveedor', () =>
      enTransaccion(async () => {
        const tag = sufijo();
        const p = await producto({ nombre: `Tornillo ${tag}` });
        const v = await variantes.create(
          variante(p.id, { sku: `TOR-${tag}`, esPredeterminada: true }),
        );
        const prov = await db().proveedor.create({
          data: { razonSocial: `Prov ${tag}`, nit: digitos(9) },
        });

        await repo.reemplazar(prov.id, [
          { varianteId: v.id!, codigoProveedor: 'T-77', esPrincipal: true },
        ]);

        const d = (await consultasProveedor.findDetail(prov.id))!;
        expect(d.variantes).toMatchObject([
          {
            varianteId: v.id,
            nombre: `Tornillo ${tag}`,
            codigoProveedor: 'T-77',
            esPrincipal: true,
          },
        ]);

        await repo.reemplazar(prov.id, []);
        expect(
          (await consultasProveedor.findDetail(prov.id))!.variantes,
        ).toEqual([]);
      }));

    it('una variante tiene un solo proveedor principal', () =>
      enTransaccion(async () => {
        const tag = sufijo();
        const p = await producto();
        const v = await variantes.create(
          variante(p.id, { esPredeterminada: true }),
        );
        const a = await db().proveedor.create({
          data: { razonSocial: `A ${tag}`, nit: digitos(9) },
        });
        const b = await db().proveedor.create({
          data: { razonSocial: `B ${tag}`, nit: digitos(10) },
        });

        await repo.reemplazar(a.id, [
          { varianteId: v.id!, codigoProveedor: null, esPrincipal: true },
        ]);
        await expect(
          repo.reemplazar(b.id, [
            { varianteId: v.id!, codigoProveedor: null, esPrincipal: true },
          ]),
        ).rejects.toBeInstanceOf(ProveedorVariantePrincipalDuplicadoError);
      }));
  });
});
