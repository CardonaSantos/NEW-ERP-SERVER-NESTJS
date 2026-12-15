import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags } from '@nestjs/swagger';

import { SoloAutenticado } from 'src/common/autorizacion/acceso.decorators';
import {
  Actor,
  ActorHttp,
  origenDe,
} from 'src/common/autorizacion/actor.decorator';

import { DescribirArchivosUseCase } from '../../application/use-cases/describir-archivos.use-case';
import { EliminarArchivoUseCase } from '../../application/use-cases/eliminar-archivo.use-case';
import { SubirArchivoUseCase } from '../../application/use-cases/subir-archivo.use-case';
import { ContextoArchivo } from '../../domain/enums/contexto-archivo.enum';
import { ArchivoResponseDto, SubirArchivoDto } from '../dto/archivo.dto';
import { ArchivoPresenter } from '../presenters/archivo.presenter';

const MAX_ARCHIVOS_POR_PETICION = 10;
/** Tope del interceptor; el caso de uso vuelve a validar el tamaño. */
const LIMITE_BYTES_SUBIDA = 10 * 1024 * 1024;

@ApiTags('archivos')
@Controller('archivos')
export class ArchivoController {
  constructor(
    private readonly subir: SubirArchivoUseCase,
    private readonly eliminar: EliminarArchivoUseCase,
    private readonly describir: DescribirArchivosUseCase,
  ) {}

  /**
   * Sube hasta 10 archivos (multipart, campo `archivos`). Devuelve cada uno con su
   * `id`: ese id es lo que después se vincula al producto, categoría, cliente…
   */
  @Post()
  @SoloAutenticado()
  @UseInterceptors(
    FilesInterceptor('archivos', MAX_ARCHIVOS_POR_PETICION, {
      limits: { fileSize: LIMITE_BYTES_SUBIDA },
    }),
  )
  async subirArchivos(
    @UploadedFiles() archivos: Express.Multer.File[],
    @Body() dto: SubirArchivoDto,
    @Actor() actor: ActorHttp,
  ): Promise<ArchivoResponseDto[]> {
    const { archivoIds } = await this.subir.execute({
      usuarioId: actor.usuarioId,
      contexto: dto.contexto ?? ContextoArchivo.GENERAL,
      archivos: (archivos ?? []).map((a) => ({
        nombreOriginal: a.originalname,
        contenido: a.buffer,
      })),
    });
    return (await this.describir.execute({ ids: archivoIds })).map((a) =>
      ArchivoPresenter.detalle(a),
    );
  }

  /** Elimina un archivo que subiste y que nada usa todavía. */
  @Delete(':archivoId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @SoloAutenticado()
  async eliminarArchivo(
    @Param('archivoId', ParseUUIDPipe) archivoId: string,
    @Actor() actor: ActorHttp,
  ): Promise<void> {
    await this.eliminar.execute({
      archivoId,
      actor: origenDe(actor),
      soloQuienLoSubio: true,
    });
  }
}
