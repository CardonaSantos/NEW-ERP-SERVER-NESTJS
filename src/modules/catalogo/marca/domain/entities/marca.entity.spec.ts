import { MarcaInvalidaError } from '../errors/marca.errors';
import { MarcaEntity } from './marca.entity';

const ahora = new Date('2026-12-15T12:00:00Z');
const despues = new Date('2026-12-16T12:00:00Z');

const nueva = () => MarcaEntity.create({ nombre: ' Truper   ' }, ahora);

const hidratada = () =>
  MarcaEntity.hydrate({ ...nueva().toPrimitives(), id: 4 });

describe('MarcaEntity', () => {
  it('nace normalizada', () => {
    const p = nueva().toPrimitives();

    expect(p.nombre).toBe('Truper');
    expect(p.activa).toBe(true);
    expect(p.creadoEn).toEqual(ahora);
  });

  it('rechaza un dato inválido', () => {
    const base = nueva().toPrimitives();

    expect(() => MarcaEntity.create({ ...base, nombre: '  ' }, ahora)).toThrow(
      MarcaInvalidaError,
    );
  });

  it('actualizar devuelve solo lo que cambió', () => {
    const x = hidratada();
    const igual = x.toPrimitives().nombre;

    expect(x.actualizar({ nombre: igual }, despues)).toEqual([]);
    expect(x.actualizadoEn).toEqual(ahora);

    expect(x.actualizar({ nombre: 'Pretul' }, despues)).toEqual(['nombre']);
    expect(x.actualizadoEn).toEqual(despues);
  });

  it('activar y desactivar avisan si hubo cambio', () => {
    const x = hidratada();

    expect(x.activar(despues)).toBe(false);
    expect(x.desactivar(despues)).toBe(true);
    expect(x.toPrimitives().activa).toBe(false);
    expect(x.desactivar(despues)).toBe(false);
    expect(x.activar(despues)).toBe(true);
    expect(x.toPrimitives().activa).toBe(true);
  });

  it('hydrate exige identificador', () => {
    expect(() => MarcaEntity.hydrate(nueva().toPrimitives())).toThrow(
      MarcaInvalidaError,
    );
  });
});
