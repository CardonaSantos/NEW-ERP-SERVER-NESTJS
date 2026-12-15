import { ProductoVarianteEntity } from '../../domain/entities/producto-variante.entity';
import { ProductoEntity } from '../../domain/entities/producto.entity';
import {
  ProductoCategoriaNoDisponibleError,
  ProductoInvalidoError,
  ProductoMarcaNoDisponibleError,
  ProductoUnidadNoDisponibleError,
} from '../../domain/errors/producto.errors';
import { CrearProductoUseCase } from './crear-producto.use-case';

const ahora = new Date('2026-12-15T12:00:00Z');
const actor = { usuarioId: 1, ip: null, userAgent: null };

function armar(
  disponibles: { cat?: boolean; marca?: boolean; uni?: boolean } = {},
) {
  const creadas: ProductoVarianteEntity[] = [];
  const auditadas: string[] = [];
  const productos = {
    create: (e: ProductoEntity) =>
      Promise.resolve(ProductoEntity.hydrate({ ...e.toPrimitives(), id: 12 })),
  };
  const variantes = {
    create: (e: ProductoVarianteEntity) => {
      creadas.push(e);
      return Promise.resolve(
        ProductoVarianteEntity.hydrate({ ...e.toPrimitives(), id: 40 }),
      );
    },
  };
  const caso = new CrearProductoUseCase(
    productos as never,
    { estanDisponibles: () => Promise.resolve(disponibles.cat ?? true) },
    { estanDisponibles: () => Promise.resolve(disponibles.marca ?? true) },
    { estanDisponibles: () => Promise.resolve(disponibles.uni ?? true) },
    variantes as never,
    {
      registrar: (i: { accion: string }) => {
        auditadas.push(i.accion);
        return Promise.resolve();
      },
    },
    { ejecutar: (f: () => Promise<unknown>) => f() } as never,
    { ahora: () => ahora, fechaOperativa: () => '2026-12-15' },
  );
  return { caso, creadas, auditadas };
}

const base = { nombre: 'Martillo', categoriaId: 3, unidadBaseId: 1, actor };

describe('CrearProductoUseCase', () => {
  it('crea el producto con su variante predeterminada', async () => {
    const { caso, creadas, auditadas } = armar();

    const r = await caso.execute({ ...base, codigos: [{ codigo: '7501' }] });

    expect(r).toEqual({ productoId: 12, varianteId: 40 });
    const v = creadas[0].toPrimitives();
    expect(v.productoId).toBe(12);
    expect(v.esPredeterminada).toBe(true);
    expect(v.sku).toBe('P000012');
    expect(v.codigos.map((c) => c.codigo)).toEqual(['7501']);
    expect(auditadas).toEqual(['PRODUCTO_CREADO']);
  });

  it('usa el SKU indicado', async () => {
    const { caso, creadas } = armar();
    await caso.execute({ ...base, marcaId: 2, sku: 'mar-001' });
    expect(creadas[0].toPrimitives().sku).toBe('MAR-001');
  });

  it('no crea nada si la categoría, la marca o la unidad no están disponibles', async () => {
    const a = armar({ cat: false });
    await expect(a.caso.execute(base)).rejects.toBeInstanceOf(
      ProductoCategoriaNoDisponibleError,
    );
    const b = armar({ marca: false });
    await expect(
      b.caso.execute({ ...base, marcaId: 2 }),
    ).rejects.toBeInstanceOf(ProductoMarcaNoDisponibleError);
    const c = armar({ uni: false });
    await expect(c.caso.execute(base)).rejects.toBeInstanceOf(
      ProductoUnidadNoDisponibleError,
    );
    expect(a.creadas.length + b.creadas.length + c.creadas.length).toBe(0);
  });

  it('rechaza un servicio con serie', async () => {
    const { caso } = armar();
    await expect(
      caso.execute({ ...base, tipo: 'SERVICIO' as never, manejaSerie: true }),
    ).rejects.toBeInstanceOf(ProductoInvalidoError);
  });
});
