import { Logger, Provider } from '@nestjs/common';

import {
  ALMACEN_CONFIG,
  AlmacenConfig,
} from '../../application/ports/almacen-config.port';
import { ALMACEN_ARCHIVOS } from '../../domain/ports/almacen-archivos.port';
import { AlmacenArchivosNoConfiguradoAdapter } from './almacen-archivos-no-configurado.adapter';
import { AlmacenArchivosSpacesAdapter } from './almacen-archivos-spaces.adapter';
import {
  CREDENCIALES_SPACES,
  CredencialesSpaces,
} from '../../application/ports/credenciales-spaces.port';

const VARIABLES = [
  'DO_SPACES_REGION',
  'DO_SPACES_ENDPOINT',
  'DO_SPACES_KEY',
  'DO_SPACES_SECRET',
  'DO_SPACES_BUCKET',
  'DO_SPACES_CDN_BASE',
] as const;

const faltantes = (entorno: NodeJS.ProcessEnv) =>
  VARIABLES.filter((v) => !entorno[v]?.trim());

export const almacenConfigProvider: Provider = {
  provide: ALMACEN_CONFIG,
  useFactory: (): AlmacenConfig => {
    const bucket = process.env.DO_SPACES_BUCKET?.trim() ?? '';
    const cdnBase = (process.env.DO_SPACES_CDN_BASE ?? '')
      .trim()
      .replace(/\/+$/, '');
    return {
      bucket,
      cdnBase,
      configurado: faltantes(process.env).length === 0,
    };
  },
};

export const credencialesSpacesProvider: Provider = {
  provide: CREDENCIALES_SPACES,
  useFactory: (): CredencialesSpaces => ({
    region: process.env.DO_SPACES_REGION ?? '',
    endpoint: process.env.DO_SPACES_ENDPOINT ?? '',
    key: process.env.DO_SPACES_KEY ?? '',
    secret: process.env.DO_SPACES_SECRET ?? '',
  }),
};

/** Spaces si están todas las variables; si no, un adaptador que avisa y falla al usarse. */
export const almacenArchivosProvider: Provider = {
  provide: ALMACEN_ARCHIVOS,
  inject: [ALMACEN_CONFIG, CREDENCIALES_SPACES],
  useFactory: (config: AlmacenConfig, credenciales: CredencialesSpaces) => {
    if (config.configurado) {
      return new AlmacenArchivosSpacesAdapter(config, credenciales);
    }
    new Logger('Archivos').warn(
      `Almacenamiento sin configurar (faltan: ${faltantes(process.env).join(', ')}). Subir archivos responderá "no disponible".`,
    );
    return new AlmacenArchivosNoConfiguradoAdapter();
  },
};
