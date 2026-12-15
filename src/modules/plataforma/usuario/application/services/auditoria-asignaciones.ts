import type { CambioAuditado } from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

import { AsignacionPedida } from '../../domain/props/usuario.props';

const texto = (a: AsignacionPedida) =>
  `sucursal ${a.sucursalId}, rol ${a.rolId}`;

/** Asignaciones agregadas y quitadas como cambios de la bitácora. */
export function cambiosDeAsignaciones(
  agregadas: AsignacionPedida[],
  quitadas: AsignacionPedida[],
): CambioAuditado[] {
  return [
    ...quitadas.map((a) => ({
      campo: 'asignacion',
      anterior: texto(a),
      nuevo: null,
    })),
    ...agregadas.map((a) => ({
      campo: 'asignacion',
      anterior: null,
      nuevo: texto(a),
    })),
  ];
}
