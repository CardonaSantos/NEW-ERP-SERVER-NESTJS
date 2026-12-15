import { MonedaCuenta } from '../enums/moneda-cuenta.enum';
import { TipoCuentaBancaria } from '../enums/tipo-cuenta-bancaria.enum';
export type ProveedorCuentaProps = {
  id: number | null;
  banco: string;
  numero: string;
  tipo: TipoCuentaBancaria;
  moneda: MonedaCuenta;
  titular: string | null;
  esPrincipal: boolean;
  activa: boolean;
};

/** Con `id` se actualiza la fila existente; sin él se crea una nueva. */
export type ProveedorCuentaInput = {
  id?: number | null;
  banco: string;
  numero: string;
  tipo?: TipoCuentaBancaria;
  moneda?: MonedaCuenta;
  titular?: string | null;
  esPrincipal?: boolean;
  activa?: boolean;
};
