import {config} from "../src/core/config";

/* Reemplaza la validación contra Auth0 en los tests: cualquier `Authorization`
   pasa, y el header `x-test-user` permite simular a otro usuario. */
export const expressjwt = jest.fn().mockImplementation(() => (req, res, next) => {
    if (req.headers.authorization) {
        req.auth = {
            sub: req.headers['x-test-user'] || 'auth0|test-user',
            [config.auth0.customKey]: {email: 'test@diario.local'}
        };
        next();
    } else {
        const error = new Error('UnauthorizedError');
        (error as any).name = 'UnauthorizedError';
        (error as any).code = 'credentials_required';
        (error as any).status = 401;
        next(error);
    }
})
