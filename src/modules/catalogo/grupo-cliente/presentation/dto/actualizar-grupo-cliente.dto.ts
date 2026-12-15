import { PartialType } from '@nestjs/swagger';

import { CrearGrupoClienteDto } from './crear-grupo-cliente.dto';

/** Solo los campos que cambian. */
export class ActualizarGrupoClienteDto extends PartialType(
  CrearGrupoClienteDto,
) {}
