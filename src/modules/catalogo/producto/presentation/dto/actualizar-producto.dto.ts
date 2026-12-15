import { OmitType, PartialType } from '@nestjs/swagger';

import { CrearProductoDto } from './crear-producto.dto';

/** Solo los campos que cambian. SKU y códigos se editan en la variante. */
export class ActualizarProductoDto extends PartialType(
  OmitType(CrearProductoDto, ['sku', 'pesoGramos', 'codigos'] as const),
) {}
