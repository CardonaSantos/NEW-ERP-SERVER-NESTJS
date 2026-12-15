import { PartialType } from '@nestjs/swagger';

import { CrearMarcaDto } from './crear-marca.dto';

/** Solo los campos que cambian. */
export class ActualizarMarcaDto extends PartialType(CrearMarcaDto) {}
