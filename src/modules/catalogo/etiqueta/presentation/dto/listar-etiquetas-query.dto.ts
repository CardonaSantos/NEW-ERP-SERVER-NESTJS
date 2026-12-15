import { IsEnum, IsOptional } from 'class-validator';

import { PaginacionQueryDto } from 'src/common/http/paginacion-query.dto';

import { OrdenEtiqueta } from '../../domain/enums/orden-etiqueta.enum';

export class ListarEtiquetaQueryDto extends PaginacionQueryDto {
  /** Columna de orden. Por defecto nombre. */
  @IsOptional()
  @IsEnum(OrdenEtiqueta)
  sortBy?: OrdenEtiqueta;
}
