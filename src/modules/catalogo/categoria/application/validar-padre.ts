import {
  CategoriaCicloError,
  CategoriaPadreNoDisponibleError,
} from '../domain/errors/categoria.errors';
import { CategoriaRepositoryPort } from '../domain/ports/categoria-repository.port';

const PROFUNDIDAD_MAXIMA = 20;

/**
 * El padre existe y está activo. Si la categoría ya existe (`categoriaId`),
 * además no puede ser ella misma ni una de sus descendientes.
 */
export async function validarPadre(
  repositorio: CategoriaRepositoryPort,
  padreId: number | null,
  categoriaId: number | null,
): Promise<void> {
  if (padreId === null) return;

  let actual = await repositorio.findById(padreId);
  if (!actual?.activa) throw new CategoriaPadreNoDisponibleError();

  // Sube por los ancestros del padre: si pasa por la categoría, habría ciclo.
  for (let nivel = 0; nivel < PROFUNDIDAD_MAXIMA && actual; nivel++) {
    if (categoriaId !== null && actual.id === categoriaId) {
      throw new CategoriaCicloError();
    }
    const siguiente: number | null = actual.padreId;
    actual = siguiente === null ? null : await repositorio.findById(siguiente);
  }
}
