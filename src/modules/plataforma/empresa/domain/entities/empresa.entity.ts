import { EmpresaInvalidaError } from '../errors/empresa.errors';
import { ActualizarEmpresaProps, EmpresaProps } from '../props/empresa.props';

const NIT = /^\d{1,12}[\dK]$/;

function textoRequerido(valor: string, campo: string, max: number): string {
  const limpio = valor.trim().replace(/\s+/g, ' ');
  if (!limpio) throw new EmpresaInvalidaError(`${campo} es obligatorio.`);
  if (limpio.length > max) {
    throw new EmpresaInvalidaError(`${campo} admite hasta ${max} caracteres.`);
  }
  return limpio;
}

function textoOpcional(valor: string | null, max: number): string | null {
  if (valor === null) return null;
  const limpio = valor.trim().replace(/\s+/g, ' ');
  if (limpio.length > max) {
    throw new EmpresaInvalidaError(`Un dato admite hasta ${max} caracteres.`);
  }
  return limpio || null;
}

/** Quita guiones y espacios y pasa a mayúsculas: 1234567-k → 1234567K. */
export function normalizarNit(nit: string): string {
  const limpio = nit.replace(/[\s-]/g, '').toUpperCase();
  if (!NIT.test(limpio)) {
    throw new EmpresaInvalidaError('El NIT no tiene un formato válido.');
  }
  return limpio;
}

/** La empresa de esta instalación (una fila, id = 1). */
export class EmpresaEntity {
  private constructor(private props: EmpresaProps) {}

  static hydrate(props: EmpresaProps): EmpresaEntity {
    return new EmpresaEntity({ ...props });
  }

  /** @returns los nombres de los campos que cambiaron. */
  actualizarDatos(cambios: ActualizarEmpresaProps, fecha: Date): string[] {
    const siguiente: EmpresaProps = { ...this.props };

    if (cambios.razonSocial !== undefined) {
      siguiente.razonSocial = textoRequerido(
        cambios.razonSocial,
        'La razón social',
        200,
      );
    }
    if (cambios.nombreComercial !== undefined) {
      siguiente.nombreComercial = textoRequerido(
        cambios.nombreComercial,
        'El nombre comercial',
        200,
      );
    }
    if (cambios.nit !== undefined) siguiente.nit = normalizarNit(cambios.nit);
    if (cambios.afiliacionIvaCodigo !== undefined) {
      siguiente.afiliacionIvaCodigo = cambios.afiliacionIvaCodigo;
    }
    if (cambios.regimenIsrCodigo !== undefined) {
      siguiente.regimenIsrCodigo = cambios.regimenIsrCodigo;
    }
    if (cambios.felCertificadorCodigo !== undefined) {
      siguiente.felCertificadorCodigo = cambios.felCertificadorCodigo;
    }
    if (cambios.felAmbiente !== undefined) {
      siguiente.felAmbiente = cambios.felAmbiente;
    }
    if (cambios.direccionFiscal !== undefined) {
      siguiente.direccionFiscal = textoOpcional(cambios.direccionFiscal, 300);
    }
    if (cambios.telefono !== undefined) {
      siguiente.telefono = textoOpcional(cambios.telefono, 30);
    }
    if (cambios.correo !== undefined) {
      siguiente.correo =
        textoOpcional(cambios.correo, 254)?.toLowerCase() ?? null;
    }

    const cambiados = (Object.keys(siguiente) as (keyof EmpresaProps)[]).filter(
      (campo) =>
        campo !== 'actualizadoEn' && siguiente[campo] !== this.props[campo],
    );

    if (cambiados.length > 0) {
      this.props = { ...siguiente, actualizadoEn: new Date(fecha) };
    }

    return cambiados;
  }

  get id(): number {
    return this.props.id;
  }

  get afiliacionIvaCodigo(): string {
    return this.props.afiliacionIvaCodigo;
  }

  get regimenIsrCodigo(): string {
    return this.props.regimenIsrCodigo;
  }

  get felCertificadorCodigo(): string | null {
    return this.props.felCertificadorCodigo;
  }

  get actualizadoEn(): Date {
    return new Date(this.props.actualizadoEn);
  }

  toPrimitives(): EmpresaProps {
    return { ...this.props, actualizadoEn: new Date(this.props.actualizadoEn) };
  }
}
