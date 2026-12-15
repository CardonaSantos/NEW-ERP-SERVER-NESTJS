import { Inject, Injectable } from '@nestjs/common';

import { EmpresaNoConfiguradaError } from '../../domain/errors/empresa.errors';
import { EmpresaDetalle } from '../queries/empresa-detalle.read-model';
import { EMPRESA_QUERY, EmpresaQueryPort } from '../queries/empresa-query.port';

@Injectable()
export class ObtenerEmpresaUseCase {
  constructor(
    @Inject(EMPRESA_QUERY) private readonly consultas: EmpresaQueryPort,
  ) {}

  async execute(): Promise<EmpresaDetalle> {
    const empresa = await this.consultas.findDetail();
    if (!empresa) throw new EmpresaNoConfiguradaError();
    return empresa;
  }
}
