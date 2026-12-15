import { OmitType, PartialType } from '@nestjs/swagger';

import { CrearUsuarioDto } from './crear-usuario.dto';

/** Datos de la cuenta y del perfil. Contraseña y sucursales van aparte. */
export class ActualizarUsuarioDto extends PartialType(
  OmitType(CrearUsuarioDto, ['contrasenaTemporal', 'asignaciones'] as const),
) {}
