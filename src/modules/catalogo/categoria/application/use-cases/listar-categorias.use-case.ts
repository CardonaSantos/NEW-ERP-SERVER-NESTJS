import { Inject, Injectable } from '@nestjs/common';

import {
  ARCHIVO,
  ArchivoFacadePort,
} from 'src/modules/plataforma/archivo/public/archivo.facade.port';
import { porId } from '../../../archivo-vista';
import { CategoriaVista } from '../queries/categoria-vista';
import {
  DireccionOrden,
  normalizarPaginacion,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';

import { OrdenCategoria } from '../../domain/enums/orden-categoria.enum';
import {
  CATEGORIA_QUERY,
  CategoriaQueryPort,
} from '../queries/categoria-query.port';

export type ListarCategoriaInput = {
  page?: number;
  limit?: number;
  search?: string;
  activa?: boolean;
  padreId?: number;
  raiz?: boolean;
  sortBy?: OrdenCategoria;
  sortDir?: DireccionOrden;
};

@Injectable()
export class ListarCategoriaUseCase {
  constructor(
    @Inject(CATEGORIA_QUERY) private readonly consultas: CategoriaQueryPort,
    @Inject(ARCHIVO) private readonly archivos: ArchivoFacadePort,
  ) {}

  async execute(
    input: ListarCategoriaInput,
  ): Promise<ResultadoPaginado<CategoriaVista>> {
    const pagina = await this.consultas.findMany({
      ...normalizarPaginacion(input),
      search: input.search ?? null,
      activa: input.activa ?? null,
      padreId: input.padreId ?? null,
      soloRaiz: input.raiz ?? false,
      sortBy: input.sortBy ?? OrdenCategoria.NOMBRE,
      sortDir: input.sortDir ?? 'asc',
    });
    const vistas = porId(
      await this.archivos.describir(
        pagina.items.flatMap((c) =>
          c.imagenArchivoId ? [c.imagenArchivoId] : [],
        ),
      ),
    );
    return {
      ...pagina,
      items: pagina.items.map((c) => ({
        ...c,
        imagen: vistas.get(c.imagenArchivoId ?? '') ?? null,
      })),
    };
  }
}
