import { ProveedorDetalle } from '../../application/queries/proveedor.read-model';
import { ProveedorResponseDto } from '../dto/proveedor-response.dto';

export class ProveedorPresenter {
  static detalle(d: ProveedorDetalle): ProveedorResponseDto {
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
}
