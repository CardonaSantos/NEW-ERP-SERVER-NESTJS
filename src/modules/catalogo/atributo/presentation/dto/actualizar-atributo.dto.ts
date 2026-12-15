import { PartialType } from '@nestjs/swagger';

import { CrearAtributoDto } from './crear-atributo.dto';

/** Solo los campos que cambian. */
export class ActualizarAtributoDto extends PartialType(CrearAtributoDto) {}
