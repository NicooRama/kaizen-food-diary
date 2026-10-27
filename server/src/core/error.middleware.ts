import {NextFunction, Response} from "express";
import {ApiError, ApiLogger, LoggedRequest} from "@consus/node-core";
import {constants} from "http2";

/* Lo que llega hasta acá es un error que nadie tradujo: un CastError de un id
   mal formado, un fallo de Mongo. Se responde 500 sin filtrar el detalle. */
export const createDiarioErrorHandler = (logger: ApiLogger) => {
    return (error: Error, req: LoggedRequest, res: Response, _next: NextFunction): Response => {
        if (error.name === 'CastError') {
            const apiError = new ApiError(constants.HTTP_STATUS_BAD_REQUEST, 'Invalid id', 'El identificador no es válido');
            return res.status(apiError.status).json({...apiError, name: undefined});
        }
        const apiError = new ApiError(constants.HTTP_STATUS_INTERNAL_SERVER_ERROR, 'Internal error', 'Unexpected error');
        logger.error('Unexpected error', {req, error})
        return res.status(apiError.status).json({...apiError, name: undefined});
    }
};
