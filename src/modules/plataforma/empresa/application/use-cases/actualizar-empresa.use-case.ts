import { Inject, Injectable } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';
import {
  UNIDAD_DE_TRABAJO,
  UnidadDeTrabajoPort,
} from 'src/common/transaccion/unidad-de-trabajo.port';
import {
  ActorAuditoria,
  AUDITORIA,
  AuditoriaFacadePort,
} from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

import { AmbienteFel } from '../../domain/enums/ambiente-fel.enum';
import {
  CatalogoFiscalNoValidoError,
  EmpresaNoConfiguradaError,
} from '../../domain/errors/empresa.errors';
import {
  EMPRESA_REPOSITORY,
  EmpresaRepositoryPort,
} from '../../domain/ports/empresa-repository.port';

export type ActualizarEmpresaInput = {
  actor: ActorAuditoria;
  razonSocial?: string;
  nombreComercial?: string;
  nit?: string;
  afiliacionIvaCodigo?: string;
  regimenIsrCodigo?: string;
  felCertificadorCodigo?: string | null;
  felAmbiente?: AmbienteFel;
  direccionFiscal?: string | null;
  telefono?: string | null;
  correo?: string | null;
};

export type ActualizarEmpresaResult = { camposCambiados: string[] };

/** Datos fiscales del emisor. La licencia solo la cambia la consola. */
@Injectable()
export class ActualizarEmpresaUseCase {
  constructor(
    @Inject(EMPRESA_REPOSITORY)
    private readonly empresas: EmpresaRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: ActualizarEmpresaInput): Promise<ActualizarEmpresaResult> {
    const { actor, ...cambios } = input;

    return this.unidad.ejecutar(async () => {
      const empresa = await this.empresas.obtener();
      if (!empresa) throw new EmpresaNoConfiguradaError();

      const antes = empresa.toPrimitives();
      const camposCambiados = empresa.actualizarDatos(
        cambios,
        this.reloj.ahora(),
      );
      if (camposCambiados.length === 0) return { camposCambiados };

      const validos = await this.empresas.catalogosValidos({
        afiliacionIva: empresa.afiliacionIvaCodigo,
        regimenIsr: empresa.regimenIsrCodigo,
        certificadorFel: empresa.felCertificadorCodigo,
      });
      if (!validos.afiliacionIva) {
        throw new CatalogoFiscalNoValidoError(
          'La afiliación al IVA no existe.',
        );
      }
      if (!validos.regimenIsr) {
        throw new CatalogoFiscalNoValidoError('El régimen de ISR no existe.');
      }
      if (!validos.certificadorFel) {
        throw new CatalogoFiscalNoValidoError('El certificador FEL no existe.');
      }

      await this.empresas.update(empresa, antes.actualizadoEn);

      const despues = empresa.toPrimitives();
      await this.auditoria.registrar({
        actor,
        accion: 'EMPRESA_EDITADA',
        entidad: 'Empresa',
        entidadId: empresa.id,
        cambios: camposCambiados.map((campo) => ({
          campo,
          anterior:
            (antes[campo as keyof typeof antes] as string | null) ?? null,
          nuevo:
            (despues[campo as keyof typeof despues] as string | null) ?? null,
        })),
      });

      return { camposCambiados };
    });
  }
}
