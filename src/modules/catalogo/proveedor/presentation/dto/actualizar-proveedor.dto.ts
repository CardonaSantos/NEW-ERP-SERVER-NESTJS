import { PartialType } from '@nestjs/swagger';

import { CrearProveedorDto } from './crear-proveedor.dto';

/** Solo los campos que cambian. */
export class ActualizarProveedorDto extends PartialType(CrearProveedorDto) {}
