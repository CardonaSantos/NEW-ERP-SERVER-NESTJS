export class CodigoNombreResponseDto {
  codigo!: string;
  nombre!: string;
}

export class LicenciaResponseDto {
  estado!: string;
  plan!: { clave: string; nombre: string } | null;
  limiteSucursales!: number | null;
  limiteUsuarios!: number | null;
  limiteDteMes!: number | null;
}

export class EmpresaResponseDto {
  razonSocial!: string;
  nombreComercial!: string;
  nit!: string;
  afiliacionIva!: CodigoNombreResponseDto;
  regimenIsr!: CodigoNombreResponseDto;
  felCertificador!: CodigoNombreResponseDto | null;
  felAmbiente!: string;
  direccionFiscal!: string | null;
  telefono!: string | null;
  correo!: string | null;
  licencia!: LicenciaResponseDto;
  actualizadoEn!: string;
}

export class CatalogosFiscalesResponseDto {
  afiliacionesIva!: CodigoNombreResponseDto[];
  regimenesIsr!: CodigoNombreResponseDto[];
  certificadoresFel!: CodigoNombreResponseDto[];
}
