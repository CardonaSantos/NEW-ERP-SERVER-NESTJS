import { Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsOptional, Min } from 'class-validator';

import { PaginacionQueryDto } from 'src/common/http/paginacion-query.dto';
import { ComoBooleano } from 'src/common/http/transformaciones-query';

import { TipoPersona } from '../../domain/enums/tipo-persona.enum';
import { OrdenCliente } from '../../domain/enums/orden-cliente.enum';

export class ListarClienteQueryDto extends PaginacionQueryDto {
  /** Solo activos (true) o inactivos (false). */
  @IsOptional()
  @ComoBooleano()
  @IsBoolean()
  activo?: boolean;

  /** Solo de este grupo de cliente. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  grupoClienteId?: number;

  /** INDIVIDUAL o JURIDICA. */
  @IsOptional()
  @IsEnum(TipoPersona)
  tipoPersona?: TipoPersona;

  /** Solo agentes retenedores de IVA (true) o los que no lo son (false). */
  @IsOptional()
  @ComoBooleano()
  @IsBoolean()
  esAgenteRetenedor?: boolean;

  /** Columna de orden. Por defecto nombre. */
  @IsOptional()
  @IsEnum(OrdenCliente)
  sortBy?: OrdenCliente;
}
