import type { Request } from 'express';

import type { SesionAutorizada } from './fuente-autorizacion.port';
import type { HabilidadUsuario } from './habilidad';

/** Lo que la cadena de guards deja en la petición. */
export type ContextoAutorizacion = {
  sesion: SesionAutorizada;
  habilidad?: HabilidadUsuario;
};

export type PeticionAutorizada = Request & {
  autorizacion?: ContextoAutorizacion;
  /** Lo lee el filtro global de excepciones para el log. */
  user?: { id: number };
};
