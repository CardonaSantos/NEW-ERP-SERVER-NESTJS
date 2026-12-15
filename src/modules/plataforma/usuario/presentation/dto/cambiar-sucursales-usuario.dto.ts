import { PickType } from '@nestjs/swagger';

import { CrearUsuarioDto } from './crear-usuario.dto';

/** El conjunto completo de sucursales con su rol. */
export class CambiarSucursalesUsuarioDto extends PickType(CrearUsuarioDto, [
  'asignaciones',
] as const) {}
