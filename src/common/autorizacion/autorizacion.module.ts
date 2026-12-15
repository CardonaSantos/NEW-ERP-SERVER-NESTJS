import { DynamicModule, Module, ModuleMetadata } from '@nestjs/common';
import { APP_GUARD, DiscoveryModule } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';

import { AutenticacionGuard } from './autenticacion.guard';
import { LicenciaGuard } from './licencia.guard';
import { opcionesLimiteIntentos } from './limite-intentos.config';
import { LimiteIntentosGuard } from './limite-intentos.guard';
import { PermisoGuard } from './permiso.guard';
import { ResolutorAutorizacion } from './resolutor-autorizacion';
import { ACCESO_TTL_SEGUNDOS, leerSecretoJwt } from './token-acceso';
import { VerificadorRutas } from './verificador-rutas';

/**
 * Cadena global de guards (estándar §6.1), en este orden:
 * autenticación → límite de intentos → licencia → permiso y sucursal.
 *
 * `imports` trae el módulo que provee `FUENTE_AUTORIZACION`
 * (plataforma/autenticacion). Los módulos de negocio no importan nada de
 * aquí salvo los decoradores.
 */
@Module({})
export class AutorizacionModule {
  static forRoot(opciones: {
    imports: NonNullable<ModuleMetadata['imports']>;
  }): DynamicModule {
    return {
      module: AutorizacionModule,
      global: true,
      imports: [
        DiscoveryModule,
        JwtModule.registerAsync({
          global: true,
          useFactory: () => ({
            secret: leerSecretoJwt(),
            signOptions: {
              algorithm: 'HS256',
              expiresIn: ACCESO_TTL_SEGUNDOS,
            },
            verifyOptions: { algorithms: ['HS256'] },
          }),
        }),
        ThrottlerModule.forRoot(opcionesLimiteIntentos),
        ...opciones.imports,
      ],
      providers: [
        ResolutorAutorizacion,
        VerificadorRutas,
        { provide: APP_GUARD, useClass: AutenticacionGuard },
        { provide: APP_GUARD, useClass: LimiteIntentosGuard },
        { provide: APP_GUARD, useClass: LicenciaGuard },
        { provide: APP_GUARD, useClass: PermisoGuard },
      ],
    };
  }
}
