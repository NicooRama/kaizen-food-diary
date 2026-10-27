import axios from "axios";
import {basePath, config} from "./config";

/**
 * Se resuelve cuando la instancia ya tiene el token puesto.
 *
 * El header no está listo cuando arranca la app: lo pone el sidebar después de
 * que `getAccessTokenSilently()` vuelve, que es una ida y vuelta a Auth0. Auth0
 * marca la sesión como iniciada ANTES de eso, así que una pantalla que pide algo
 * apenas se sabe que hay usuario saldría sin `Authorization` y se comería un 401.
 * Mismo mecanismo que stockear.
 */
let markAuthorizationHeaderReady: () => void = () => undefined;

const authorizationHeaderReady = new Promise<void>((resolve) => {
    markAuthorizationHeaderReady = resolve;
});

/* Con tope: si la sesión nunca deja el token, el pedido sale igual y falla con
   un 401 visible en vez de dejar la pantalla cargando para siempre. */
export const waitForAuthorizationHeader = (timeoutMs = 5000): Promise<unknown> =>
    Promise.race([
        authorizationHeaderReady,
        new Promise((resolve) => setTimeout(resolve, timeoutMs)),
    ]);

export const apiAxiosInstance = axios.create({baseURL: config.apiUrl || `${basePath}/api`});

/* Todos los pedidos de la app son autenticados: esperan el token acá y no en
   cada servicio. El header se copia a mano porque axios fusiona los defaults
   ANTES de correr los interceptores: el token puesto mientras se esperaba no
   llegaría al pedido. */
apiAxiosInstance.interceptors.request.use(async (request) => {
    await waitForAuthorizationHeader();
    const authorization = apiAxiosInstance.defaults.headers.common.Authorization;
    if (authorization) request.headers.set('Authorization', authorization as string);
    return request;
});

export const setAuthorizationHeader = (token: string) => {
    apiAxiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`;
    markAuthorizationHeaderReady();
}

export const deleteAuthorizationHeader = () => {
    apiAxiosInstance.defaults.headers.common.Authorization = ``;
};
