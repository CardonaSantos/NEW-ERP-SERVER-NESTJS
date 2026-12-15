import { Module } from '@nestjs/common';

import { AuditoriaModule } from '../auditoria/auditoria.module';
import { EmpresaModule } from '../empresa/empresa.module';
import { UsuarioFacade } from './application/facade/usuario.facade';
import { HASH_CONTRASENA } from './application/ports/hash-contrasena.port';
import { USUARIO_QUERY } from './application/queries/usuario-query.port';
import { ReglasUsuarioService } from './application/services/reglas-usuario.service';
import { ActualizarUsuarioUseCase } from './application/use-cases/actualizar-usuario.use-case';
import { AutenticarConContrasenaUseCase } from './application/use-cases/autenticar-con-contrasena.use-case';
import { CambiarEstadoUsuarioUseCase } from './application/use-cases/cambiar-estado-usuario.use-case';
import { CambiarMiContrasenaUseCase } from './application/use-cases/cambiar-mi-contrasena.use-case';
import { CambiarSucursalesUsuarioUseCase } from './application/use-cases/cambiar-sucursales-usuario.use-case';
import { CrearUsuarioUseCase } from './application/use-cases/crear-usuario.use-case';
import { ListarUsuariosUseCase } from './application/use-cases/listar-usuarios.use-case';
import { ObtenerUsuarioUseCase } from './application/use-cases/obtener-usuario.use-case';
import { RestablecerContrasenaUseCase } from './application/use-cases/restablecer-contrasena.use-case';
import { USUARIO_REPOSITORY } from './domain/ports/usuario-repository.port';
import { ContrasenaScryptAdapter } from './infra/crypto/contrasena-scrypt.adapter';
import { UsuarioPrismaQuery } from './infra/prisma/usuario-prisma.query';
import { UsuarioPrismaRepository } from './infra/prisma/usuario-prisma.repository';
import { UsuarioController } from './presentation/http/usuario.controller';
import { USUARIO } from './public/usuario.facade.port';

/** Cuentas de la empresa, su perfil y su rol en cada sucursal. */
@Module({
  imports: [EmpresaModule, AuditoriaModule],
  controllers: [UsuarioController],
  providers: [
    // Casos de uso
    ListarUsuariosUseCase,
    ObtenerUsuarioUseCase,
    CrearUsuarioUseCase,
    ActualizarUsuarioUseCase,
    CambiarEstadoUsuarioUseCase,
    RestablecerContrasenaUseCase,
    CambiarSucursalesUsuarioUseCase,
    AutenticarConContrasenaUseCase,
    CambiarMiContrasenaUseCase,
    // Services
    ReglasUsuarioService,
    // Fachada
    UsuarioFacade,
    { provide: USUARIO, useExisting: UsuarioFacade },
    // Adaptadores
    { provide: USUARIO_REPOSITORY, useClass: UsuarioPrismaRepository },
    { provide: USUARIO_QUERY, useClass: UsuarioPrismaQuery },
    { provide: HASH_CONTRASENA, useClass: ContrasenaScryptAdapter },
  ],
  exports: [USUARIO],
})
export class UsuarioModule {}
