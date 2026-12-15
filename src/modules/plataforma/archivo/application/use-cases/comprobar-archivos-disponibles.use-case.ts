import { Inject, Injectable } from '@nestjs/common';

import {
  ARCHIVO_REPOSITORY,
  ArchivoRepositoryPort,
} from '../../domain/ports/archivo-repository.port';

@Injectable()
export class ComprobarArchivosDisponiblesUseCase {
  constructor(
    @Inject(ARCHIVO_REPOSITORY)
    private readonly repositorio: ArchivoRepositoryPort,
  ) {}

  async execute(input: { ids: string[] }): Promise<boolean> {
    const unicos = [...new Set(input.ids)];
    if (unicos.length === 0) return true;
    return (
      (await this.repositorio.findManyByIds(unicos)).length === unicos.length
    );
  }
}
