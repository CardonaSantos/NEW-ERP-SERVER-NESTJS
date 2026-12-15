import { Controller, Get } from '@nestjs/common';

import { Public } from '../common/autorizacion/acceso.decorators';

/** Comprobación de vida del servidor. */
@Controller('salud')
export class SaludController {
  @Get()
  @Public()
  verificar(): { estado: 'ok' } {
    return { estado: 'ok' };
  }
}
