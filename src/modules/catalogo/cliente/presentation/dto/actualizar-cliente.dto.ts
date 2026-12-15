import { PartialType } from '@nestjs/swagger';

import { CrearClienteDto } from './crear-cliente.dto';

/** Solo los campos que cambian. */
export class ActualizarClienteDto extends PartialType(CrearClienteDto) {}
