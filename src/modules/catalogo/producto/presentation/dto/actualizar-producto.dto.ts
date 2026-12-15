import { PartialType } from '@nestjs/swagger';

import { CrearProductoDto } from './crear-producto.dto';

/** Solo los campos que cambian. */
export class ActualizarProductoDto extends PartialType(CrearProductoDto) {}
