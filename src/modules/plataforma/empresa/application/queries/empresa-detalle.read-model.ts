export type EmpresaDetalle = {
  razonSocial: string;
  nombreComercial: string;
  nit: string;
  afiliacionIva: { codigo: string; nombre: string };
  regimenIsr: { codigo: string; nombre: string };
  felCertificador: { codigo: string; nombre: string } | null;
  felAmbiente: string;
  direccionFiscal: string | null;
  telefono: string | null;
  correo: string | null;
  licencia: {
    estado: string;
    plan: { clave: string; nombre: string } | null;
    limiteSucursales: number | null;
    limiteUsuarios: number | null;
    limiteDteMes: number | null;
  };
  actualizadoEn: Date;
};

export type CatalogoFiscalItem = { codigo: string; nombre: string };

export type CatalogosFiscales = {
  afiliacionesIva: CatalogoFiscalItem[];
  regimenesIsr: CatalogoFiscalItem[];
  certificadoresFel: CatalogoFiscalItem[];
};
