import { PartialType, PickType } from '@nestjs/swagger';

import { CrearRolDto } from './crear-rol.dto';

/** Nombre y descripción. Los permisos van por PUT /:rolId/permisos. */
export class ActualizarRolDto extends PartialType(
  PickType(CrearRolDto, ['nombre', 'descripcion'] as const),
) {}
