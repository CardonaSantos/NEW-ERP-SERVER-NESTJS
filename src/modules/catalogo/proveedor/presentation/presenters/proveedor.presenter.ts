import { ProveedorDetalleVista } from '../../application/queries/proveedor-vista';
import { ProveedorResumen } from '../../application/queries/proveedor.read-model';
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
      afiliacionIva: d.afiliacionIva ? { ...d.afiliacionIva } : null,
      regimenIsrCodigo: d.regimenIsrCodigo,
      regimenIsr: d.regimenIsr ? { ...d.regimenIsr } : null,
      contactoPrincipal: d.contactoPrincipal
        ? { ...d.contactoPrincipal }
        : null,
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

  static detalle(d: ProveedorDetalleVista): ProveedorDetalleResponseDto {
    return {
      ...ProveedorPresenter.resumen(d),
      archivos: d.archivos.map((a) => ({ ...a })),
      creadoPor: d.creadoPor ? { ...d.creadoPor } : null,
      variantes: d.variantes.map((x) => ({ ...x })),
      contactos: d.contactos.map((x) => ({ ...x })),
      cuentas: d.cuentas.map((x) => ({ ...x })),
    };
  }
}
