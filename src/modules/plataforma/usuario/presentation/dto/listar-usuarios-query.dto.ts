import { Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsOptional, Min } from 'class-validator';

import { PaginacionQueryDto } from 'src/common/http/paginacion-query.dto';
import { ComoBooleano } from 'src/common/http/transformaciones-query';

import { OrdenUsuario } from '../../domain/enums/orden-usuario.enum';

export class ListarUsuariosQueryDto extends PaginacionQueryDto {
  /** Solo activos (true) o inactivos (false). */
  @IsOptional()
  @ComoBooleano()
  @IsBoolean()
  activo?: boolean;

  /** Solo usuarios asignados a esta sucursal. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  sucursalId?: number;

  /** Solo usuarios con este rol en alguna sucursal. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  rolId?: number;

  /** Columna de orden. Por defecto nombre. */
  @IsOptional()
  @IsEnum(OrdenUsuario)
  sortBy?: OrdenUsuario;
}
