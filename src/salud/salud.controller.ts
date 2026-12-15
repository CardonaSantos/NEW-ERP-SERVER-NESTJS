import { Controller, Get } from '@nestjs/common';

/**
 * Comprobación de vida del servidor. Cuando exista el guard global de la
 * etapa de auth, esta ruta llevará @Public().
 */
@Controller('salud')
export class SaludController {
  @Get()
  verificar(): { estado: 'ok' } {
    return { estado: 'ok' };
  }
}
