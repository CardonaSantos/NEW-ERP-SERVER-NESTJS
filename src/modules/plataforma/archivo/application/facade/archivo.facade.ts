import { Injectable } from '@nestjs/common';

import type { ActorAuditoria } from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

import {
  ArchivoDescrito,
  ArchivoFacadePort,
} from '../../public/archivo.facade.port';
import { ComprobarArchivosDisponiblesUseCase } from '../use-cases/comprobar-archivos-disponibles.use-case';
import { DescribirArchivosUseCase } from '../use-cases/describir-archivos.use-case';
import { EliminarArchivoUseCase } from '../use-cases/eliminar-archivo.use-case';

@Injectable()
export class ArchivoFacade implements ArchivoFacadePort {
  constructor(
    private readonly comprobar: ComprobarArchivosDisponiblesUseCase,
    private readonly describirArchivos: DescribirArchivosUseCase,
    private readonly eliminar: EliminarArchivoUseCase,
  ) {}

  estanDisponibles(ids: string[]): Promise<boolean> {
    return this.comprobar.execute({ ids });
  }

  describir(ids: string[]): Promise<ArchivoDescrito[]> {
    return this.describirArchivos.execute({ ids });
  }

  eliminarSiHuerfano(id: string, actor: ActorAuditoria): Promise<void> {
    return this.eliminar.execute({
      archivoId: id,
      actor,
      soloQuienLoSubio: false,
      ignorarSiEnUso: true,
    });
  }
}
