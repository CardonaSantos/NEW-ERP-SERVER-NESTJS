import {
  enumValido,
  idOpcional,
  textoOpcional,
  textoRequerido,
} from 'src/common/hexagonal/texto';

import { MonedaCuenta } from '../enums/moneda-cuenta.enum';
import { TipoCuentaBancaria } from '../enums/tipo-cuenta-bancaria.enum';
import { ProveedorCuentaInvalidoError } from '../errors/proveedor-cuenta.errors';
import {
  ProveedorCuentaInput,
  ProveedorCuentaProps,
} from '../props/proveedor-cuenta.props';

const error = (mensaje: string) => new ProveedorCuentaInvalidoError(mensaje);

/** Cuenta bancaria del proveedor para pagarle por transferencia. */
export class ProveedorCuentaEntity {
  private constructor(private readonly props: ProveedorCuentaProps) {}

  static create(input: ProveedorCuentaInput): ProveedorCuentaEntity {
    const props: ProveedorCuentaProps = {
      id: idOpcional(input.id, 'El identificador', error),
      banco: textoRequerido(input.banco, 'El banco', 80, error),
      numero: textoRequerido(input.numero, 'El número de cuenta', 40, error),
      tipo: enumValido(
        input.tipo ?? TipoCuentaBancaria.MONETARIA,
        TipoCuentaBancaria,
        'El tipo de cuenta',
        error,
      ),
      moneda: enumValido(
        input.moneda ?? MonedaCuenta.GTQ,
        MonedaCuenta,
        'La moneda',
        error,
      ),
      titular: textoOpcional(input.titular, 'El titular', 120, error),
      esPrincipal: input.esPrincipal ?? false,
      activa: input.activa ?? true,
    };
    return new ProveedorCuentaEntity(props);
  }

  get id(): number | null {
    return this.props.id;
  }

  toPrimitives(): ProveedorCuentaProps {
    return { ...this.props };
  }
}
