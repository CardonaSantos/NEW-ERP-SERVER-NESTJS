import { CategoriaQueryPort } from '../queries/categoria-query.port';
import { CategoriaPlana } from '../queries/categoria.read-model';
import { ObtenerArbolCategoriasUseCase } from './obtener-arbol-categorias.use-case';

const plana = (id: number, padreId: number | null): CategoriaPlana => ({
  id,
  padreId,
  nombre: `C${id}`,
  slug: `c${id}`,
  orden: 0,
  activa: true,
});

const caso = (filas: CategoriaPlana[]) =>
  new ObtenerArbolCategoriasUseCase({
    findTodas: () => Promise.resolve(filas),
  } as unknown as CategoriaQueryPort);

describe('ObtenerArbolCategoriasUseCase', () => {
  it('anida cada categoría bajo su padre', async () => {
    const arbol = await caso([
      plana(1, null),
      plana(2, 1),
      plana(3, 1),
      plana(4, 2),
      plana(5, null),
    ]).execute({});

    expect(arbol.map((n) => n.id)).toEqual([1, 5]);
    expect(arbol[0].hijas.map((n) => n.id)).toEqual([2, 3]);
    expect(arbol[0].hijas[0].hijas.map((n) => n.id)).toEqual([4]);
  });

  it('si el padre no viene (filtrado), la hija sube a la raíz', async () => {
    const arbol = await caso([plana(2, 1), plana(3, 2)]).execute({
      soloActivas: true,
    });
    expect(arbol.map((n) => n.id)).toEqual([2]);
    expect(arbol[0].hijas.map((n) => n.id)).toEqual([3]);
  });
});
