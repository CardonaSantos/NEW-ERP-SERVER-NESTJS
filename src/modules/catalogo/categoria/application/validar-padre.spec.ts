import { CategoriaEntity } from '../domain/entities/categoria.entity';
import {
  CategoriaCicloError,
  CategoriaPadreNoDisponibleError,
} from '../domain/errors/categoria.errors';
import { CategoriaRepositoryPort } from '../domain/ports/categoria-repository.port';
import { validarPadre } from './validar-padre';

const ahora = new Date('2026-12-15T12:00:00Z');

const fila = (id: number, padreId: number | null, activa = true) =>
  CategoriaEntity.hydrate({
    id,
    padreId,
    nombre: `C${id}`,
    slug: `c${id}`,
    descripcion: null,
    orden: 0,
    activa,
    creadoEn: ahora,
    actualizadoEn: ahora,
  });

const repo = (filas: CategoriaEntity[]) =>
  ({
    findById: (id: number) =>
      Promise.resolve(filas.find((f) => f.id === id) ?? null),
  }) as unknown as CategoriaRepositoryPort;

describe('validarPadre', () => {
  // 1 → 2 → 3 (3 es hija de 2, 2 es hija de 1)
  const arbol = [fila(1, null), fila(2, 1), fila(3, 2), fila(4, null, false)];

  it('sin padre no valida nada', async () => {
    await expect(validarPadre(repo(arbol), null, 1)).resolves.toBeUndefined();
  });

  it('acepta un padre activo que no crea ciclo', async () => {
    await expect(validarPadre(repo(arbol), 2, null)).resolves.toBeUndefined();
    await expect(validarPadre(repo(arbol), 1, 3)).resolves.toBeUndefined();
  });

  it('rechaza un padre inexistente o inactivo', async () => {
    await expect(validarPadre(repo(arbol), 99, null)).rejects.toBeInstanceOf(
      CategoriaPadreNoDisponibleError,
    );
    await expect(validarPadre(repo(arbol), 4, null)).rejects.toBeInstanceOf(
      CategoriaPadreNoDisponibleError,
    );
  });

  it('rechaza ponerla dentro de sí misma o de una descendiente', async () => {
    await expect(validarPadre(repo(arbol), 1, 1)).rejects.toBeInstanceOf(
      CategoriaCicloError,
    );
    await expect(validarPadre(repo(arbol), 3, 1)).rejects.toBeInstanceOf(
      CategoriaCicloError,
    );
  });
});
