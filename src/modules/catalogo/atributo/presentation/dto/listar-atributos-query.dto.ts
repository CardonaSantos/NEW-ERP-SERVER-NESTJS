import { IsBoolean, IsEnum, IsOptional } from 'class-validator';

import { PaginacionQueryDto } from 'src/common/http/paginacion-query.dto';
import { ComoBooleano } from 'src/common/http/transformaciones-query';

import { OrdenAtributo } from '../../domain/enums/orden-atributo.enum';

export class ListarAtributoQueryDto extends PaginacionQueryDto {
  /** Solo activos (true) o inactivos (false). */
  @IsOptional()
  @ComoBooleano()
  @IsBoolean()
  activo?: boolean;

  /** Columna de orden. Por defecto nombre. */
  @IsOptional()
  @IsEnum(OrdenAtributo)
  sortBy?: OrdenAtributo;
}
