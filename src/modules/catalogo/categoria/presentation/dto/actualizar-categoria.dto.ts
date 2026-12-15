import { PartialType } from '@nestjs/swagger';

import { CrearCategoriaDto } from './crear-categoria.dto';

/** Solo los campos que cambian. */
export class ActualizarCategoriaDto extends PartialType(CrearCategoriaDto) {}
