import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { ValidacionModule } from './common/validacion/validacion.module';
import { ExcepcionesModule } from './common/excepciones/excepciones.module';
import { RelojModule } from './common/reloj/reloj.module';
import { TransaccionModule } from './common/transaccion/transaccion.module';
import { SaludController } from './salud/salud.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    // ValidationPipe global (VALIDACION_MODO: estricto | observacion).
    ValidacionModule,
    // Filtro global: los 500 nunca exponen stack ni detalle interno.
    ExcepcionesModule,
    // Global: puerto RELOJ (hora y fecha de negocio en America/Guatemala).
    RelojModule,
    // Global: unidad de trabajo (transacciones Prisma en los casos de uso).
    TransaccionModule,
  ],
  controllers: [SaludController],
})
export class AppModule {}
