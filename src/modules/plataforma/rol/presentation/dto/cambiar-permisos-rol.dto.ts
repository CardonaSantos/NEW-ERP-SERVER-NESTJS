import { PickType } from '@nestjs/swagger';

import { CrearRolDto } from './crear-rol.dto';

/** El conjunto completo de permisos que queda en el rol. */
export class CambiarPermisosRolDto extends PickType(CrearRolDto, [
  'permisos',
] as const) {}
