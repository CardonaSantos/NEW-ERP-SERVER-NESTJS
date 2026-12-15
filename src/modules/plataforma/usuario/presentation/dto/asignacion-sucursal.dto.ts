import { IsInt, Min } from 'class-validator';

export class AsignacionSucursalDto {
  /** Sucursal asignada. */
  @IsInt()
  @Min(1)
  sucursalId!: number;

  /** Rol del usuario en esa sucursal. */
  @IsInt()
  @Min(1)
  rolId!: number;
}
