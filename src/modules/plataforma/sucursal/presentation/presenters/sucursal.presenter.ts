import {
  DepartamentoConMunicipios,
  SucursalDetalle,
  SucursalListadoItem,
} from '../../application/queries/sucursal.read-model';
import {
  DepartamentoResponseDto,
  SucursalListadoResponseDto,
  SucursalResponseDto,
} from '../dto/sucursal-response.dto';

export class SucursalPresenter {
  static item(s: SucursalListadoItem): SucursalListadoResponseDto {
    return {
      id: s.id,
      codigo: s.codigo,
      nombre: s.nombre,
      codigoEstablecimientoSat: s.codigoEstablecimientoSat,
      departamento: s.departamento,
      municipio: s.municipio,
      activa: s.activa,
      usuariosAsignados: s.usuariosAsignados,
    };
  }

  static detalle(s: SucursalDetalle): SucursalResponseDto {
    return {
      id: s.id,
      codigo: s.codigo,
      nombre: s.nombre,
      codigoEstablecimientoSat: s.codigoEstablecimientoSat,
      nombreComercial: s.nombreComercial,
      direccion: s.direccion,
      departamento: { id: s.departamento.id, nombre: s.departamento.nombre },
      municipio: { id: s.municipio.id, nombre: s.municipio.nombre },
      codigoPostal: s.codigoPostal,
      telefono: s.telefono,
      activa: s.activa,
      desactivadaEn: s.desactivadaEn?.toISOString() ?? null,
      creadoEn: s.creadoEn.toISOString(),
      actualizadoEn: s.actualizadoEn.toISOString(),
    };
  }

  static departamento(d: DepartamentoConMunicipios): DepartamentoResponseDto {
    return {
      id: d.id,
      codigo: d.codigo,
      nombre: d.nombre,
      municipios: d.municipios.map((m) => ({ id: m.id, nombre: m.nombre })),
    };
  }
}
