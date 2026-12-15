import { Module } from '@nestjs/common';

import { ArchivoModule } from './archivo/archivo.module';
import { AuditoriaModule } from './auditoria/auditoria.module';
import { AutenticacionModule } from './autenticacion/autenticacion.module';
import { EmpresaModule } from './empresa/empresa.module';
import { RolModule } from './rol/rol.module';
import { SucursalModule } from './sucursal/sucursal.module';
import { UsuarioModule } from './usuario/usuario.module';

/** Contexto plataforma: empresa, sucursales, cuentas, roles, sesiones y bitácora. */
@Module({
  imports: [
    AuditoriaModule,
    ArchivoModule,
    EmpresaModule,
    SucursalModule,
    RolModule,
    UsuarioModule,
    AutenticacionModule,
  ],
})
export class PlataformaModule {}
