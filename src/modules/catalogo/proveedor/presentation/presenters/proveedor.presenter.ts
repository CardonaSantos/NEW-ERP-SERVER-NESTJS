import {
  ProveedorDetalle,
  ProveedorResumen,
} from '../../application/queries/proveedor.read-model';
import {
  ProveedorDetalleResponseDto,
  ProveedorResponseDto,
} from '../dto/proveedor-response.dto';

export class ProveedorPresenter {
  static resumen(d: ProveedorResumen): ProveedorResponseDto {
    return {
      id: d.id,
      nit: d.nit,
      razonSocial: d.razonSocial,
      nombreComercial: d.nombreComercial,
      esExtranjero: d.esExtranjero,
      pais: d.pais,
      idTributarioExterno: d.idTributarioExterno,
      afiliacionIvaCodigo: d.afiliacionIvaCodigo,
      regimenIsrCodigo: d.regimenIsrCodigo,
      correo: d.correo,
      telefono: d.telefono,
      direccion: d.direccion,
      activo: d.activo,
      desactivadoEn: d.desactivadoEn?.toISOString() ?? null,
      creadoPorId: d.creadoPorId,
      creadoEn: d.creadoEn.toISOString(),
      actualizadoEn: d.actualizadoEn.toISOString(),
    };
  }

  static detalle(d: ProveedorDetalle): ProveedorDetalleResponseDto {
    return {
      ...ProveedorPresenter.resumen(d),
      contactos: d.contactos.map((x) => ({ ...x })),
      cuentas: d.cuentas.map((x) => ({ ...x })),
    };
  }
}
