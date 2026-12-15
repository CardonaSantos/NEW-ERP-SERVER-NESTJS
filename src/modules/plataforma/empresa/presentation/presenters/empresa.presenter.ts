import {
  CatalogoFiscalItem,
  CatalogosFiscales,
  EmpresaDetalle,
} from '../../application/queries/empresa-detalle.read-model';
import {
  CatalogosFiscalesResponseDto,
  CodigoNombreResponseDto,
  EmpresaResponseDto,
} from '../dto/empresa-response.dto';

const codigoNombre = (c: CatalogoFiscalItem): CodigoNombreResponseDto => ({
  codigo: c.codigo,
  nombre: c.nombre,
});

export class EmpresaPresenter {
  static detalle(e: EmpresaDetalle): EmpresaResponseDto {
    return {
      razonSocial: e.razonSocial,
      nombreComercial: e.nombreComercial,
      nit: e.nit,
      afiliacionIva: codigoNombre(e.afiliacionIva),
      regimenIsr: codigoNombre(e.regimenIsr),
      felCertificador: e.felCertificador
        ? codigoNombre(e.felCertificador)
        : null,
      felAmbiente: e.felAmbiente,
      direccionFiscal: e.direccionFiscal,
      telefono: e.telefono,
      correo: e.correo,
      licencia: {
        estado: e.licencia.estado,
        plan: e.licencia.plan
          ? { clave: e.licencia.plan.clave, nombre: e.licencia.plan.nombre }
          : null,
        limiteSucursales: e.licencia.limiteSucursales,
        limiteUsuarios: e.licencia.limiteUsuarios,
        limiteDteMes: e.licencia.limiteDteMes,
      },
      actualizadoEn: e.actualizadoEn.toISOString(),
    };
  }

  static catalogos(c: CatalogosFiscales): CatalogosFiscalesResponseDto {
    return {
      afiliacionesIva: c.afiliacionesIva.map(codigoNombre),
      regimenesIsr: c.regimenesIsr.map(codigoNombre),
      certificadoresFel: c.certificadoresFel.map(codigoNombre),
    };
  }
}
