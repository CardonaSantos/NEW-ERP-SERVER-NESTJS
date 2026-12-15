import { PickType } from '@nestjs/swagger';

import { CrearUsuarioDto } from './crear-usuario.dto';

export class RestablecerContrasenaDto extends PickType(CrearUsuarioDto, [
  'contrasenaTemporal',
] as const) {}
