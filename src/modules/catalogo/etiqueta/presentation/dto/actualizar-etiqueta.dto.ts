import { PartialType } from '@nestjs/swagger';

import { CrearEtiquetaDto } from './crear-etiqueta.dto';

/** Solo los campos que cambian. */
export class ActualizarEtiquetaDto extends PartialType(CrearEtiquetaDto) {}
