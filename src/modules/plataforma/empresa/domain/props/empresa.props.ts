import { AmbienteFel } from '../enums/ambiente-fel.enum';

/** Datos fiscales del emisor. La licencia y los límites no son de aquí. */
export type EmpresaProps = {
  id: number;
  razonSocial: string;
  nombreComercial: string;
  /** Sin guiones ni espacios, en mayúsculas (1234567K). */
  nit: string;
  afiliacionIvaCodigo: string;
  regimenIsrCodigo: string;
  felCertificadorCodigo: string | null;
  felAmbiente: AmbienteFel;
  direccionFiscal: string | null;
  telefono: string | null;
  correo: string | null;
  actualizadoEn: Date;
};

export type ActualizarEmpresaProps = Partial<
  Omit<EmpresaProps, 'id' | 'actualizadoEn'>
>;
