import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { METHOD_METADATA, PATH_METADATA } from '@nestjs/common/constants';
import { DiscoveryService, MetadataScanner } from '@nestjs/core';

import { ACCESO_RUTA } from './acceso.decorators';

/**
 * Detiene el arranque si alguna ruta no declara `@Public`, `@SoloAutenticado`
 * o `@Requiere` (diseño de auth: así no se repite el hueco del CRM, donde
 * 22 de 62 controladores no tenían `@Roles`).
 */
@Injectable()
export class VerificadorRutas implements OnApplicationBootstrap {
  private readonly logger = new Logger(VerificadorRutas.name);

  constructor(
    private readonly discovery: DiscoveryService,
    private readonly scanner: MetadataScanner,
  ) {}

  onApplicationBootstrap(): void {
    const sinDeclarar = this.rutasSinDeclarar();

    if (sinDeclarar.length > 0) {
      throw new Error(
        `Rutas sin @Public, @SoloAutenticado ni @Requiere: ${sinDeclarar.join(', ')}`,
      );
    }

    this.logger.log('Todas las rutas declaran su acceso.');
  }

  rutasSinDeclarar(): string[] {
    const faltan: string[] = [];

    for (const envoltura of this.discovery.getControllers()) {
      const clase = envoltura.metatype as (new () => unknown) | undefined;
      if (!clase) continue;

      const prototipo = clase.prototype as Record<string, unknown>;
      const deClase = Reflect.getMetadata(ACCESO_RUTA, clase) !== undefined;

      for (const metodo of this.scanner.getAllMethodNames(prototipo)) {
        const handler = prototipo[metodo] as object;
        const esRuta =
          Reflect.getMetadata(PATH_METADATA, handler) !== undefined &&
          Reflect.getMetadata(METHOD_METADATA, handler) !== undefined;

        if (!esRuta) continue;

        if (
          !deClase &&
          Reflect.getMetadata(ACCESO_RUTA, handler) === undefined
        ) {
          faltan.push(`${clase.name}.${metodo}`);
        }
      }
    }

    return faltan;
  }
}
