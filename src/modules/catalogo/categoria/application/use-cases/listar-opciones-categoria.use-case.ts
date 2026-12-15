import { Inject, Injectable } from '@nestjs/common';

import {
  terminosDeBusqueda,
  LIMITE_OPCIONES,
} from 'src/common/hexagonal/busqueda';

import { CategoriaOpcion } from '../queries/categoria.read-model';
import {
  CATEGORIA_QUERY,
  CategoriaQueryPort,
} from '../queries/categoria-query.port';

const SEPARADOR = ' › ';

/** Categorías activas para un select, cada una con su ruta ("Herramientas › Manuales"). */
@Injectable()
export class ListarOpcionesCategoriaUseCase {
  constructor(
    @Inject(CATEGORIA_QUERY) private readonly consultas: CategoriaQueryPort,
  ) {}

  async execute(input: { search?: string }): Promise<CategoriaOpcion[]> {
    const planas = await this.consultas.findTodas(true);
    const porId = new Map(planas.map((p) => [p.id, p]));

    const ruta = (id: number): string => {
      const partes: string[] = [];
      let actual = porId.get(id);
      // Tope por seguridad: el árbol no tiene ciclos, pero la lectura no lo asume.
      for (let n = 0; actual && n < 20; n++) {
        partes.unshift(actual.nombre);
        actual =
          actual.padreId === null ? undefined : porId.get(actual.padreId);
      }
      return partes.join(SEPARADOR);
    };

    const terminos = terminosDeBusqueda(input.search).map((t) =>
      t.toLowerCase(),
    );
    return planas
      .map((p) => ({
        id: p.id,
        nombre: p.nombre,
        ruta: ruta(p.id),
        padreId: p.padreId,
      }))
      .filter((o) => terminos.every((t) => o.ruta.toLowerCase().includes(t)))
      .sort((a, b) => a.ruta.localeCompare(b.ruta, 'es'))
      .slice(0, LIMITE_OPCIONES);
  }
}
