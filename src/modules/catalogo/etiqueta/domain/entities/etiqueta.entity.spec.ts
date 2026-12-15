import { EtiquetaInvalidaError } from '../errors/etiqueta.errors';
import { EtiquetaEntity } from './etiqueta.entity';

const ahora = new Date('2026-12-15T12:00:00Z');
const despues = new Date('2026-12-16T12:00:00Z');

const nueva = () =>
  EtiquetaEntity.create({ nombre: ' Temporada  escolar ' }, ahora);

const hidratada = () =>
  EtiquetaEntity.hydrate({ ...nueva().toPrimitives(), id: 4 });

describe('EtiquetaEntity', () => {
  it('nace normalizada', () => {
    const p = nueva().toPrimitives();

    expect(p.nombre).toBe('Temporada escolar');
    expect(p.creadoEn).toEqual(ahora);
  });

  it('rechaza un dato inválido', () => {
    const base = nueva().toPrimitives();

    expect(() =>
      EtiquetaEntity.create({ ...base, nombre: 'x'.repeat(61) }, ahora),
    ).toThrow(EtiquetaInvalidaError);
  });

  it('actualizar devuelve solo lo que cambió', () => {
    const x = hidratada();
    const igual = x.toPrimitives().nombre;

    expect(x.actualizar({ nombre: igual }, despues)).toEqual([]);
    expect(x.actualizadoEn).toEqual(ahora);

    expect(x.actualizar({ nombre: 'Importado' }, despues)).toEqual(['nombre']);
    expect(x.actualizadoEn).toEqual(despues);
  });

  it('hydrate exige identificador', () => {
    expect(() => EtiquetaEntity.hydrate(nueva().toPrimitives())).toThrow(
      EtiquetaInvalidaError,
    );
  });
});
