import {NextFunction, Response} from "express";
import {MongoRequest, UserRequest} from "@consus/node-core";

/**
 * El listado de un recurso propio: solo los documentos del usuario del token.
 *
 * Reemplaza al `all` de `ApiController` para estos recursos porque ese pagina con
 * `offset`/`limit` y acá se trae todo: la despensa, los platos y las dietas de una
 * persona son decenas de documentos, y el cliente los necesita completos para
 * calcular totales.
 */
export const listOfUser = (model, sort: Record<string, 1 | -1> = {createdAt: 1}) =>
    async (req: UserRequest & MongoRequest, res: Response, next: NextFunction): Promise<void> => {
        let documents;
        try {
            documents = await model.find({userId: req.user._id}).sort(sort).select('-__v').lean();
        } catch (error) {
            return next(error);
        }
        res.json(documents);
    };

/* El `userId` sale siempre del token: si viniera del body, cualquiera podría
   escribir en el diario de otro. */
export const forbidUserIdInBody = (req: UserRequest, res: Response, next: NextFunction) => {
    if (req.body && !Array.isArray(req.body)) {
        delete req.body.userId;
    }
    next();
};
