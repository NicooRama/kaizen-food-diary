import {NextFunction, Response, Router} from 'express';
import {checkAuth0Jwt, UserRequest} from "@consus/node-core";
import {config} from "../core/config";

/**
 * Pasa el token de Auth0 a `req.user`.
 *
 * Es el `auth0ToUserRequest` de node-core, pero sin asumir que el token trae el
 * claim propio (`AUTH0_CUSTOM_KEY`): ese claim lo agrega una Action del tenant, y
 * en un tenant sin ella el de node-core explota leyendo `.email` de `undefined`.
 * El diario solo necesita el `sub`; el mail es informativo.
 */
const auth0ToUser = (req: UserRequest & { auth?: any }, res: Response, next: NextFunction) => {
    if (req.auth?.sub === undefined) {
        return next();
    }
    req.user = {
        _id: req.auth.sub,
        username: req.auth[config.auth0.customKey]?.email || req.auth.email,
    };
    next();
};

export const userMiddlewares = [
    checkAuth0Jwt({...config.auth0}),
    auth0ToUser,
];

/* Todo el diario es de quien lo escribe: no hay recursos públicos, así que cada
   router arranca pidiendo sesión. */
export const addUserMiddlewares = (router: Router) => {
    router.use(...userMiddlewares);
}
