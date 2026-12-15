import { Module } from '@nestjs/common';

import { FUENTE_AUTORIZACION } from 'src/common/autorizacion/fuente-autorizacion.port';

import { AuditoriaModule } from '../auditoria/auditoria.module';
import { UsuarioModule } from '../usuario/usuario.module';
import { INTENTOS_AUTENTICACION } from './application/ports/intentos-autenticacion.port';
import { TOKENS } from './application/ports/tokens.port';
import { AUTENTICACION_QUERY } from './application/queries/autenticacion-query.port';
import { EmisionTokensService } from './application/services/emision-tokens.service';
import { ActualizarMiContrasenaUseCase } from './application/use-cases/actualizar-mi-contrasena.use-case';
import { CambiarSucursalActivaUseCase } from './application/use-cases/cambiar-sucursal-activa.use-case';
import { CerrarMiSesionUseCase } from './application/use-cases/cerrar-mi-sesion.use-case';
import { CerrarOtrasSesionesUseCase } from './application/use-cases/cerrar-otras-sesiones.use-case';
import { CerrarSesionUseCase } from './application/use-cases/cerrar-sesion.use-case';
import { CerrarSesionesDeUsuarioUseCase } from './application/use-cases/cerrar-sesiones-de-usuario.use-case';
import { IniciarSesionUseCase } from './application/use-cases/iniciar-sesion.use-case';
import { ListarMisSesionesUseCase } from './application/use-cases/listar-mis-sesiones.use-case';
import { ObtenerMiContextoUseCase } from './application/use-cases/obtener-mi-contexto.use-case';
import { RefrescarSesionUseCase } from './application/use-cases/refrescar-sesion.use-case';
import { SESION_REPOSITORY } from './domain/ports/sesion-repository.port';
import { TokensJwtAdapter } from './infra/jwt/tokens-jwt.adapter';
import { AutenticacionPrismaQuery } from './infra/prisma/autenticacion-prisma.query';
import { FuenteAutorizacionPrismaAdapter } from './infra/prisma/fuente-autorizacion-prisma.adapter';
import { IntentosAutenticacionPrismaAdapter } from './infra/prisma/intentos-autenticacion-prisma.adapter';
import { SesionPrismaRepository } from './infra/prisma/sesion-prisma.repository';
import { AuthController } from './presentation/http/auth.controller';
import { SesionUsuarioController } from './presentation/http/sesion-usuario.controller';

/**
 * Login, sesiones y refresh. Provee además `FUENTE_AUTORIZACION`, lo que
 * la cadena global de guards lee en cada petición.
 */
@Module({
  imports: [UsuarioModule, AuditoriaModule],
  controllers: [AuthController, SesionUsuarioController],
  providers: [
    // Casos de uso
    IniciarSesionUseCase,
    RefrescarSesionUseCase,
    CerrarSesionUseCase,
    ObtenerMiContextoUseCase,
    CambiarSucursalActivaUseCase,
    ActualizarMiContrasenaUseCase,
    ListarMisSesionesUseCase,
    CerrarMiSesionUseCase,
    CerrarOtrasSesionesUseCase,
    CerrarSesionesDeUsuarioUseCase,
    // Services
    EmisionTokensService,
    // Adaptadores
    { provide: SESION_REPOSITORY, useClass: SesionPrismaRepository },
    { provide: AUTENTICACION_QUERY, useClass: AutenticacionPrismaQuery },
    { provide: TOKENS, useClass: TokensJwtAdapter },
    {
      provide: INTENTOS_AUTENTICACION,
      useClass: IntentosAutenticacionPrismaAdapter,
    },
    { provide: FUENTE_AUTORIZACION, useClass: FuenteAutorizacionPrismaAdapter },
  ],
  exports: [FUENTE_AUTORIZACION],
})
export class AutenticacionModule {}
