import { IsInt, IsPositive } from 'class-validator';

export class CambiarSucursalDto {
  @IsInt()
  @IsPositive()
  sucursalId!: number;
}
