// =====================================================================
// [PRUEBAS] Frontend: tiendas Pinia, permisos, persistencia y errores
// =====================================================================
import { AxiosError, AxiosHeaders } from 'axios';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import type { RespuestaSesion } from '../src/types/api';

// [PRUEBAS] localStorage en memoria (las pruebas corren en Node, sin navegador)
const almacen = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => almacen.get(k) ?? null,
  setItem: (k: string, v: string) => void almacen.set(k, v),
  removeItem: (k: string) => void almacen.delete(k),
  clear: () => almacen.clear(),
});

// [API] se reemplaza la API real por funciones simuladas
const { refrescarMock, loginMock } = vi.hoisted(() => ({
  refrescarMock: vi.fn<() => Promise<RespuestaSesion>>(),
  loginMock: vi.fn<(email: string, password: string) => Promise<RespuestaSesion>>(),
}));
vi.mock('../src/services/api', () => ({
  apiAuth: { login: loginMock, refrescar: refrescarMock, logout: vi.fn(), logoutTodas: vi.fn() },
  apiAdmin: {},
  apiVotante: {},
}));

const { useAuthStore } = await import('../src/stores/auth');
const { rolTienePermiso } = await import('../src/utils/permisos');
const { leerPersistido, guardarPersistido } = await import('../src/utils/persistencia');
const { mensajeError } = await import('../src/services/http');

const sesion = (rol: RespuestaSesion['admin']['rol'] = 'admin'): RespuestaSesion => ({
  accessToken: 'jwt-de-prueba',
  expiraEn: Date.now() + 15 * 60_000,
  admin: { id: 'a1', email: 'a@test.local', nombre: 'Ana', rol },
});

beforeEach(() => {
  setActivePinia(createPinia());
  refrescarMock.mockReset();
  loginMock.mockReset();
  almacen.clear();
});

describe('[TIENDA PINIA] [AUTENTICACION] auth', () => {
  test('login exitoso guarda el access token SOLO en memoria', async () => {
    loginMock.mockResolvedValue(sesion());
    const auth = useAuthStore();
    expect(await auth.login('a@test.local', 'clave')).toBe(true);
    expect(auth.autenticado).toBe(true);
    expect(auth.estado).toBe('listo');
    expect(almacen.size).toBe(0); // nada en localStorage
  });

  test('login fallido deja estado de error con mensaje', async () => {
    loginMock.mockRejectedValue(new Error('Correo o clave incorrectos'));
    const auth = useAuthStore();
    expect(await auth.login('a@test.local', 'mala')).toBe(false);
    expect(auth.estado).toBe('error');
    expect(auth.error).toBe('Correo o clave incorrectos');
  });

  test('[TOKEN REFRESCO] varias llamadas simultaneas comparten UN solo refresh', async () => {
    let resolver: (s: RespuestaSesion) => void = () => undefined;
    refrescarMock.mockReturnValue(new Promise((r) => (resolver = r)));
    const auth = useAuthStore();
    const llamadas = [auth.refrescar(), auth.refrescar(), auth.asegurarSesion()];
    resolver(sesion());
    expect(await Promise.all(llamadas)).toEqual([true, true, true]);
    expect(refrescarMock).toHaveBeenCalledTimes(1);
  });

  test('[GUARDIA DE NAVEGACION] sin cookie valida, asegurarSesion devuelve false y limpia', async () => {
    refrescarMock.mockRejectedValue(new Error('401'));
    const auth = useAuthStore();
    expect(await auth.asegurarSesion()).toBe(false);
    expect(auth.autenticado).toBe(false);
  });

  test('[ROLES Y PERMISOS] puede() depende del rol', async () => {
    loginMock.mockResolvedValue(sesion('auditor'));
    const auth = useAuthStore();
    await auth.login('x@test.local', 'c');
    expect(auth.puede('auditoria:leer')).toBe(true);
    expect(auth.puede('encuestas:crear')).toBe(false);
  });
});

describe('[ROLES Y PERMISOS] matriz', () => {
  test('admin crea pero no ve auditoria; superadmin ve todo', () => {
    expect(rolTienePermiso('admin', 'encuestas:crear')).toBe(true);
    expect(rolTienePermiso('admin', 'auditoria:leer')).toBe(false);
    expect(rolTienePermiso('superadmin', 'auditoria:verificar')).toBe(true);
  });
});

describe('[TIENDA PINIA] persistencia selectiva', () => {
  const esNumeros = (d: unknown): d is number[] => Array.isArray(d) && d.every((x) => typeof x === 'number');

  test('guarda y lee un valor valido', () => {
    guardarPersistido('k', [1, 2]);
    expect(leerPersistido('k', esNumeros, [])).toEqual([1, 2]);
  });

  test('si el dato guardado fue manipulado, usa el valor por defecto', () => {
    almacen.set('k', '{"no":"es un arreglo"}');
    expect(leerPersistido('k', esNumeros, [])).toEqual([]);
    almacen.set('k', 'json roto{');
    expect(leerPersistido('k', esNumeros, [])).toEqual([]);
  });
});

describe('[ERRORES] mensajeError', () => {
  const errorAxios = (status: number, data: unknown): AxiosError =>
    new AxiosError('fallo', 'ERR', undefined, undefined, {
      status,
      data,
      statusText: '',
      headers: {},
      config: { headers: new AxiosHeaders() },
    });

  test('usa el mensaje del backend y agrega los detalles de validacion', () => {
    const e = errorAxios(400, {
      error: 'Datos no validos',
      codigo: 'VALIDACION',
      correlationId: 'c',
      detalles: [{ campo: 'titulo', mensaje: 'Maximo 200 caracteres' }],
    });
    expect(mensajeError(e)).toBe('Datos no validos: Maximo 200 caracteres');
  });

  test('si la respuesta no es del backend (ej: HTML de un proxy) muestra un mensaje generico', () => {
    expect(mensajeError(errorAxios(502, '<html>Bad gateway</html>'))).toBe('No se pudo conectar con el servidor');
  });
});
