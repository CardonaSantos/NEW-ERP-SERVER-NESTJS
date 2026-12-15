import { ArchivoVista } from '../../../archivo-vista';
import {
  ProveedorArchivoLectura,
  ProveedorDetalle,
} from './proveedor.read-model';

export type ProveedorArchivoVista = ProveedorArchivoLectura & {
  archivo: ArchivoVista | null;
};

export type ProveedorDetalleVista = Omit<ProveedorDetalle, 'archivos'> & {
  archivos: ProveedorArchivoVista[];
};
