import { Inject, Injectable } from '@nestjs/common';

import { CatalogosFiscales } from '../queries/empresa-detalle.read-model';
import { EMPRESA_QUERY, EmpresaQueryPort } from '../queries/empresa-query.port';

@Injectable()
export class ListarCatalogosFiscalesUseCase {
  constructor(
    @Inject(EMPRESA_QUERY) private readonly consultas: EmpresaQueryPort,
  ) {}

  execute(): Promise<CatalogosFiscales> {
    return this.consultas.catalogosFiscales();
  }
}
