import { Inject, Injectable } from '@nestjs/common';

import { CategoriaNodo } from '../queries/categoria.read-model';
import {
  CATEGORIA_QUERY,
  CategoriaQueryPort,
} from '../queries/categoria-query.port';

export type ObtenerArbolCategoriasInput = { soloActivas?: boolean };

/** Las categorías anidadas por padre, en el orden de la lista. */
@Injectable()
export class ObtenerArbolCategoriasUseCase {
  constructor(
    @Inject(CATEGORIA_QUERY) private readonly consultas: CategoriaQueryPort,
  ) {}

  async execute(input: ObtenerArbolCategoriasInput): Promise<CategoriaNodo[]> {
    const planas = await this.consultas.findTodas(input.soloActivas ?? false);

    const nodos = new Map<number, CategoriaNodo>(
      planas.map((p) => [
        p.id,
        {
          id: p.id,
          nombre: p.nombre,
          slug: p.slug,
          orden: p.orden,
          activa: p.activa,
          hijas: [],
        },
      ]),
    );

    const raices: CategoriaNodo[] = [];
    for (const plana of planas) {
      const nodo = nodos.get(plana.id)!;
      const padre = plana.padreId === null ? null : nodos.get(plana.padreId);
      // Si el padre no viene (está filtrado), la hija sube a la raíz.
      (padre ? padre.hijas : raices).push(nodo);
    }
    return raices;
  }
}
