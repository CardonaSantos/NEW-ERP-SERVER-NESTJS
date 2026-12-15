import { Inject, Injectable } from '@nestjs/common';

import {
  ALMACEN_ARCHIVOS,
  AlmacenArchivosPort,
} from '../../domain/ports/almacen-archivos.port';
import {
  ARCHIVO_REPOSITORY,
  ArchivoRepositoryPort,
} from '../../domain/ports/archivo-repository.port';
import {
  ANCHO_MINIATURA,
  esClavePublica,
} from '../../domain/policies/contexto-archivo.policy';
import { ArchivoDescrito } from '../../public/archivo.facade.port';

const SEGUNDOS_URL_PRIVADA = 15 * 60;

/** Archivos con las direcciones que la UI necesita para mostrarlos o descargarlos. */
@Injectable()
export class DescribirArchivosUseCase {
  constructor(
    @Inject(ARCHIVO_REPOSITORY)
    private readonly repositorio: ArchivoRepositoryPort,
    @Inject(ALMACEN_ARCHIVOS) private readonly almacen: AlmacenArchivosPort,
  ) {}

  async execute(input: { ids: string[] }): Promise<ArchivoDescrito[]> {
    if (input.ids.length === 0) return [];
    const archivos = await this.repositorio.findManyByIds(input.ids);

    return Promise.all(
      archivos.map(async (a): Promise<ArchivoDescrito> => {
        const publico = esClavePublica(a.clave);
        const direccion = (clave: string) =>
          publico
            ? Promise.resolve(this.almacen.urlPublica(clave))
            : this.almacen.urlFirmada(clave, SEGUNDOS_URL_PRIVADA);

        const miniatura = a.variantes.find((v) => v.ancho === ANCHO_MINIATURA);
        return {
          id: a.id,
          nombreOriginal: a.nombreOriginal,
          mimeType: a.mimeType,
          tamanoBytes: a.tamanoBytes,
          esImagen: a.mimeType.startsWith('image/'),
          ancho: a.ancho,
          alto: a.alto,
          publico,
          url: await direccion(a.clave),
          miniaturaUrl: miniatura ? await direccion(miniatura.clave) : null,
          creadoEn: a.creadoEn,
        };
      }),
    );
  }
}
