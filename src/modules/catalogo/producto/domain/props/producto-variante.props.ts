import { TipoCodigo } from '../enums/tipo-codigo.enum';

export type VarianteCodigoProps = {
  codigo: string;
  tipo: TipoCodigo;
  unidadId: number | null;
};

export type ProductoVarianteProps = {
  id: number | null;
  productoId: number;
  sku: string;
  nombre: string | null;
  esPredeterminada: boolean;
  pesoGramos: number | null;
  largoCm: number | null;
  anchoCm: number | null;
  altoCm: number | null;
  orden: number;
  activa: boolean;
  desactivadaEn: Date | null;
  creadoEn: Date;
  actualizadoEn: Date;
  codigos: VarianteCodigoProps[];
};

export type CodigoEntrada = {
  codigo: string;
  tipo?: TipoCodigo;
  unidadId?: number | null;
};

export type CrearVarianteProps = {
  productoId: number;
  /** Sin SKU solo se acepta en la predeterminada: se arma con el id del producto. */
  sku?: string | null;
  nombre?: string | null;
  esPredeterminada?: boolean;
  pesoGramos?: number | null;
  largoCm?: number | null;
  anchoCm?: number | null;
  altoCm?: number | null;
  orden?: number;
  codigos?: CodigoEntrada[];
};

export type ActualizarVarianteProps = Partial<
  Omit<CrearVarianteProps, 'productoId' | 'esPredeterminada'>
>;
