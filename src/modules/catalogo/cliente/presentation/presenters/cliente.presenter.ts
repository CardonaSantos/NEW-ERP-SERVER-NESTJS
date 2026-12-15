import { ClienteDetalle } from '../../application/queries/cliente.read-model';
import { ClienteResponseDto } from '../dto/cliente-response.dto';

export class ClientePresenter {
  static detalle(d: ClienteDetalle): ClienteResponseDto {
    return {
      id: d.id,
      tipoPersona: d.tipoPersona,
      nombre: d.nombre,
      nombreComercial: d.nombreComercial,
      correo: d.correo,
      telefono: d.telefono,
      grupoClienteId: d.grupoClienteId,
      esAgenteRetenedor: d.esAgenteRetenedor,
      notas: d.notas,
      activo: d.activo,
      desactivadoEn: d.desactivadoEn?.toISOString() ?? null,
      creadoPorId: d.creadoPorId,
      creadoEn: d.creadoEn.toISOString(),
      actualizadoEn: d.actualizadoEn.toISOString(),
    };
  }
}
