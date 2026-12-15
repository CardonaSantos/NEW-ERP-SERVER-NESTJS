import { AmbienteFel } from '../enums/ambiente-fel.enum';
import { EmpresaInvalidaError } from '../errors/empresa.errors';
import { EmpresaProps } from '../props/empresa.props';
import { EmpresaEntity, normalizarNit } from './empresa.entity';

const base = (): EmpresaProps => ({
  id: 1,
  razonSocial: 'Comercial Ejemplo, S.A.',
  nombreComercial: 'Ejemplo',
  nit: '1234567K',
  afiliacionIvaCodigo: 'GEN',
  regimenIsrCodigo: 'UTILIDADES',
  felCertificadorCodigo: null,
  felAmbiente: AmbienteFel.PRUEBAS,
  direccionFiscal: null,
  telefono: null,
  correo: null,
  actualizadoEn: new Date('2026-12-01T00:00:00Z'),
});

describe('EmpresaEntity', () => {
  const fecha = new Date('2026-12-15T12:00:00Z');

  it('normaliza el NIT y devuelve solo los campos que cambiaron', () => {
    const empresa = EmpresaEntity.hydrate(base());

    const cambios = empresa.actualizarDatos(
      { nit: '1234567-k', nombreComercial: '  Ejemplo   Centro ' },
      fecha,
    );

    expect(cambios).toEqual(['nombreComercial']);
    expect(empresa.toPrimitives().nombreComercial).toBe('Ejemplo Centro');
    expect(empresa.actualizadoEn).toEqual(fecha);
  });

  it('no toca la fecha si nada cambió', () => {
    const empresa = EmpresaEntity.hydrate(base());

    expect(
      empresa.actualizarDatos({ razonSocial: base().razonSocial }, fecha),
    ).toEqual([]);
    expect(empresa.actualizadoEn).toEqual(base().actualizadoEn);
  });

  it('rechaza un NIT mal formado y una razón social vacía', () => {
    const empresa = EmpresaEntity.hydrate(base());

    expect(() => empresa.actualizarDatos({ nit: '12AB' }, fecha)).toThrow(
      EmpresaInvalidaError,
    );
    expect(() => empresa.actualizarDatos({ razonSocial: '  ' }, fecha)).toThrow(
      EmpresaInvalidaError,
    );
  });

  it('acepta NIT con K final', () => {
    expect(normalizarNit(' 576-090-k ')).toBe('576090K');
  });
});
