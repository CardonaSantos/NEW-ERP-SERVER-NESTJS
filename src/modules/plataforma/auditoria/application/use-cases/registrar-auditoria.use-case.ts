import { Inject, Injectable } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';

import {
  AUDITORIA_REPOSITORY,
  AuditoriaRepositoryPort,
} from '../../domain/ports/auditoria-repository.port';
import { RegistrarAuditoriaInput } from '../../public/auditoria.facade.port';

@Injectable()
export class RegistrarAuditoriaUseCase {
  constructor(
    @Inject(AUDITORIA_REPOSITORY)
    private readonly auditoria: AuditoriaRepositoryPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  async execute(input: RegistrarAuditoriaInput): Promise<void> {
    await this.auditoria.registrar({ ...input, creadoEn: this.reloj.ahora() });
  }
}
