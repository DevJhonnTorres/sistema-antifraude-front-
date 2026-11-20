// =====================================================================
// [ROLES Y PERMISOS] Copia de la matriz del backend, SOLO para mostrar u
// ocultar botones. La seguridad real la valida el backend en cada endpoint.
//
// QUE HACE: dice que permisos tiene cada rol (superadmin, admin, auditor).
// COMO FUNCIONA: 1) PERMISOS_POR_ROL lista los permisos por rol. 2) rolTienePermiso
//   consulta esa lista. 3) la tienda auth la expone como auth.puede(permiso).
// QUIEN LO USA: stores/auth.ts, router/index.ts (meta.permiso), vistas y componentes del admin.
// SI QUIERES CAMBIAR ALGO:
//   - Para agregar un permiso o cambiar roles -> edita aqui y TAMBIEN
//     backend/src/domain/permisos.ts (deben ser identicas).
//   - Para proteger una pantalla con un permiso -> meta.permiso en src/router/index.ts.
//   - Para cambiar el nombre mostrado de un rol -> NOMBRE_ROL (aqui).
// =====================================================================
import type { Rol } from '../types/api';

/**
 * [ROLES Y PERMISOS] Permiso: nombres validos de permiso ("recurso:accion").
 * SI QUIERES CAMBIAR: para AGREGAR UN PERMISO -> agregalo aqui y en PERMISOS_POR_ROL
 * y TAMBIEN en backend/src/domain/permisos.ts (tipo Permiso y PERMISOS_POR_ROL) y
 * protege el endpoint con requierePermiso en backend/src/routes/index.ts.
 */
export type Permiso =
  | 'encuestas:leer'
  | 'encuestas:crear'
  | 'encuestas:editar'
  | 'encuestas:eliminar'
  | 'resultados:leer'
  | 'auditoria:leer'
  | 'auditoria:verificar'
  | 'encuestas:todas';

/**
 * [ROLES Y PERMISOS] PERMISOS_POR_ROL: matriz rol -> permisos (copia de la del backend).
 * SI QUIERES CAMBIAR: lo que puede hacer un rol -> edita su lista aqui y TAMBIEN
 * PERMISOS_POR_ROL en backend/src/domain/permisos.ts (si no, el boton se vera pero el backend dara 403,
 * o al reves). Los nombres de rol (Rol) estan en src/types/api.ts.
 */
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

/**
 * [ROLES Y PERMISOS] rolTienePermiso: true si el rol incluye el permiso.
 * RECIBE: rol, permiso. DEVUELVE: boolean.
 * QUIEN LO USA: stores/auth.ts (puede) y por ahi el router y las vistas.
 */
export const rolTienePermiso = (rol: Rol, permiso: Permiso): boolean => PERMISOS_POR_ROL[rol].includes(permiso);

/** [ROLES Y PERMISOS] NOMBRE_ROL: texto para mostrar cada rol en pantalla. SI QUIERES CAMBIAR: edita el texto aqui. */
export const NOMBRE_ROL: Readonly<Record<Rol, string>> = {
  superadmin: 'Superadministrador',
  admin: 'Administrador',
  auditor: 'Auditor',
};
