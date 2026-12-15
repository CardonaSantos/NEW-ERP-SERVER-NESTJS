import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

import { PaginacionQueryDto } from 'src/common/http/paginacion-query.dto';
import { Recortar } from 'src/common/http/transformaciones-query';

const DIA = /^\d{4}-\d{2}-\d{2}$/;

export class ListarAuditoriaQueryDto extends PaginacionQueryDto {
  /** Desde este día (YYYY-MM-DD, America/Guatemala). */
  @IsOptional()
  @Matches(DIA, { message: 'desde debe tener el formato YYYY-MM-DD' })
  desde?: string;

  /** Hasta este día inclusive (YYYY-MM-DD). */
  @IsOptional()
  @Matches(DIA, { message: 'hasta debe tener el formato YYYY-MM-DD' })
  hasta?: string;

  /** Solo eventos de esta sucursal. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  sucursalId?: number;

  /** Solo eventos hechos por este usuario. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  actorUsuarioId?: number;

  /** Usuario, Rol, Sucursal, Empresa… */
  @IsOptional()
  @Recortar()
  @IsString()
  @MaxLength(60)
  entidad?: string;

  /** Id del registro afectado. */
  @IsOptional()
  @Recortar()
  @IsString()
  @MaxLength(60)
  entidadId?: string;

  /** USUARIO_CREADO, ROL_PERMISOS_CAMBIADOS… */
  @IsOptional()
  @Recortar()
  @IsString()
  @MaxLength(60)
  accion?: string;
}
