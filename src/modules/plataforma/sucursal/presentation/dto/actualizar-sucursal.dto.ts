import { PartialType } from '@nestjs/swagger';

import { CrearSucursalDto } from './crear-sucursal.dto';

/** Solo los campos que cambian. */
export class ActualizarSucursalDto extends PartialType(CrearSucursalDto) {}
