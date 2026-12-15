import { PartialType } from '@nestjs/swagger';

import { CrearUnidadDto } from './crear-unidad.dto';

/** Solo los campos que cambian. */
export class ActualizarUnidadDto extends PartialType(CrearUnidadDto) {}
