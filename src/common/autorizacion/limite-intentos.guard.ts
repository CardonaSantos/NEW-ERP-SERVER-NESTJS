import { ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

import { LIMITAR_INTENTOS } from './acceso.decorators';

/**
 * Throttling solo en las rutas con `@LimitarIntentos` (login, refresh,
 * contraseña). Corre después de la autenticación para que el contador de
 * identidad use el usuario cuando lo hay.
 */
@Injectable()
export class LimiteIntentosGuard extends ThrottlerGuard {
  protected async shouldSkip(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') return true;

    const tipo = this.reflector.getAllAndOverride<string | undefined>(
      LIMITAR_INTENTOS,
      [context.getHandler(), context.getClass()],
    );

    return !tipo;
  }
}
