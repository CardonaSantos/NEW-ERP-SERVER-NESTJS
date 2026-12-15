import { Module } from '@nestjs/common';

import { AuditoriaModule } from '../auditoria/auditoria.module';
import { ArchivoFacade } from './application/facade/archivo.facade';
import { ComprobarArchivosDisponiblesUseCase } from './application/use-cases/comprobar-archivos-disponibles.use-case';
import { DescribirArchivosUseCase } from './application/use-cases/describir-archivos.use-case';
import { EliminarArchivoUseCase } from './application/use-cases/eliminar-archivo.use-case';
import { SubirArchivoUseCase } from './application/use-cases/subir-archivo.use-case';
import { ARCHIVO_REPOSITORY } from './domain/ports/archivo-repository.port';
import { PROCESADOR_IMAGEN } from './domain/ports/procesador-imagen.port';
import { ArchivoPrismaRepository } from './infra/prisma/archivo-prisma.repository';
import { ProcesadorImagenSharpAdapter } from './infra/sharp/procesador-imagen-sharp.adapter';
import {
  almacenArchivosProvider,
  almacenConfigProvider,
  credencialesSpacesProvider,
} from './infra/spaces/almacen-config.provider';
import { ArchivoController } from './presentation/http/archivo.controller';
import { ARCHIVO } from './public/archivo.facade.port';

/**
 * Archivos: subir y eliminar, con el original en DigitalOcean Spaces y las
 * versiones reducidas de las imágenes. Las fotos de catálogo son públicas
 * (CDN); los adjuntos de personas, privados con dirección firmada.
 */
@Module({
  imports: [AuditoriaModule],
  controllers: [ArchivoController],
  providers: [
    SubirArchivoUseCase,
    EliminarArchivoUseCase,
    DescribirArchivosUseCase,
    ComprobarArchivosDisponiblesUseCase,
    ArchivoFacade,
    { provide: ARCHIVO, useExisting: ArchivoFacade },
    almacenConfigProvider,
    credencialesSpacesProvider,
    almacenArchivosProvider,
    { provide: ARCHIVO_REPOSITORY, useClass: ArchivoPrismaRepository },
    { provide: PROCESADOR_IMAGEN, useClass: ProcesadorImagenSharpAdapter },
  ],
  exports: [ARCHIVO],
})
export class ArchivoModule {}
