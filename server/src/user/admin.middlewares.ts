import {NextFunction, Response} from 'express';
import {constants} from "http2";
import {ApiError, UserRequest} from "@consus/node-core";
import {config} from "../core/config";

export const isAdmin = (userId?: string) => !!userId && config.adminUserIds.includes(userId);

/* Para lo que es de todos (la guía de verduras): leer puede cualquiera con
   sesión, cambiarlo solo quien figure en `ADMIN_USER_IDS`. */
export const requireAdmin = (req: UserRequest, res: Response, next: NextFunction) => {
    if (isAdmin(req.user?._id)) return next();
    next(new ApiError(constants.HTTP_STATUS_FORBIDDEN, 'Forbidden', 'Solo un administrador puede hacer esto'));
};
