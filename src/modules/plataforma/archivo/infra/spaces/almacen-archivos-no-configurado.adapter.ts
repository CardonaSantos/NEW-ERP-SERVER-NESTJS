import { Injectable } from '@nestjs/common';

import { AlmacenamientoNoDisponibleError } from '../../domain/errors/archivo.errors';
import { AlmacenArchivosPort } from '../../domain/ports/almacen-archivos.port';

/**
 * Se usa cuando faltan las variables DO_SPACES_*: el servidor arranca igual y
 * cualquier operación de archivos responde "almacenamiento no disponible".
 */
@Injectable()
export class AlmacenArchivosNoConfiguradoAdapter
  implements AlmacenArchivosPort
{
  guardar(): Promise<void> {
    return Promise.reject(new AlmacenamientoNoDisponibleError());
  }

  borrar(): Promise<void> {
    return Promise.reject(new AlmacenamientoNoDisponibleError());
  }

  urlPublica(): string {
    throw new AlmacenamientoNoDisponibleError();
  }

  urlFirmada(): Promise<string> {
    return Promise.reject(new AlmacenamientoNoDisponibleError());
  }
}
