// =====================================================================
// [ROLES Y PERMISOS] Copia de la matriz del backend, SOLO para mostrar u
// ocultar botones. La seguridad real la valida el backend en cada endpoint.
// =====================================================================
import type { Rol } from '../types/api';

export type Permiso =
  | 'encuestas:leer'
  | 'encuestas:crear'
  | 'encuestas:editar'
  | 'encuestas:eliminar'
  | 'resultados:leer'
  | 'auditoria:leer'
  | 'auditoria:verificar'
  | 'encuestas:todas';

const PERMISOS_POR_ROL: Readonly<Record<Rol, readonly Permiso[]>> = {
  superadmin: [
    'encuestas:leer',
    'encuestas:crear',
    'encuestas:editar',
    'encuestas:eliminar',
    'resultados:leer',
    'auditoria:leer',
    'auditoria:verificar',
    'encuestas:todas',
  ],
  admin: ['encuestas:leer', 'encuestas:crear', 'encuestas:editar', 'encuestas:eliminar', 'resultados:leer'],
  auditor: ['encuestas:leer', 'resultados:leer', 'auditoria:leer', 'auditoria:verificar', 'encuestas:todas'],
};

export const rolTienePermiso = (rol: Rol, permiso: Permiso): boolean => PERMISOS_POR_ROL[rol].includes(permiso);

export const NOMBRE_ROL: Readonly<Record<Rol, string>> = {
  superadmin: 'Superadministrador',
  admin: 'Administrador',
  auditor: 'Auditor',
};
