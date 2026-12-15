import { IsBoolean, IsEnum, IsOptional } from 'class-validator';

import { PaginacionQueryDto } from 'src/common/http/paginacion-query.dto';
import { ComoBooleano } from 'src/common/http/transformaciones-query';

import { OrdenGrupoCliente } from '../../domain/enums/orden-grupo-cliente.enum';

export class ListarGrupoClienteQueryDto extends PaginacionQueryDto {
  /** Solo activos (true) o inactivos (false). */
  @IsOptional()
  @ComoBooleano()
  @IsBoolean()
  activo?: boolean;

  /** Columna de orden. Por defecto nombre. */
  @IsOptional()
  @IsEnum(OrdenGrupoCliente)
  sortBy?: OrdenGrupoCliente;
}
