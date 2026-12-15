import { IsOptional, IsString, MaxLength } from 'class-validator';

export class RefreshDto {
  /** Solo Android. La web lo manda en la cookie `nova_rt`. */
  @IsOptional()
  @IsString()
  @MaxLength(256)
  refreshToken?: string;
}
