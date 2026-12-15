import { ClienteDetalleVista } from '../../application/queries/cliente-vista';
import { ClienteResumen } from '../../application/queries/cliente.read-model';
import {
  ClienteDetalleResponseDto,
  ClienteResponseDto,
} from '../dto/cliente-response.dto';

export class ClientePresenter {
  static resumen(d: ClienteResumen): ClienteResponseDto {
    return {
      id: d.id,
      tipoPersona: d.tipoPersona,
      nombre: d.nombre,
      nombreComercial: d.nombreComercial,
      correo: d.correo,
      telefono: d.telefono,
      grupoClienteId: d.grupoClienteId,
      grupo: d.grupo ? { ...d.grupo } : null,
      documentoFiscal: d.documentoFiscal ? { ...d.documentoFiscal } : null,
      contactoPrincipal: d.contactoPrincipal
        ? { ...d.contactoPrincipal }
        : null,
      esAgenteRetenedor: d.esAgenteRetenedor,
      notas: d.notas,
      activo: d.activo,
      desactivadoEn: d.desactivadoEn?.toISOString() ?? null,
      creadoPorId: d.creadoPorId,
      creadoEn: d.creadoEn.toISOString(),
      actualizadoEn: d.actualizadoEn.toISOString(),
    };
  }

  static detalle(d: ClienteDetalleVista): ClienteDetalleResponseDto {
    return {
      ...ClientePresenter.resumen(d),
      archivos: d.archivos.map((a) => ({ ...a })),
      creadoPor: d.creadoPor ? { ...d.creadoPor } : null,
      documentos: d.documentos.map((x) => ({ ...x })),
      contactos: d.contactos.map((x) => ({ ...x })),
      direcciones: d.direcciones.map((x) => ({
        ...x,
        departamento: x.departamento ? { ...x.departamento } : null,
        municipio: x.municipio ? { ...x.municipio } : null,
      })),
    };
  }
}
