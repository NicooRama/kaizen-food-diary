import {LoggedRequest, success, UserRequest} from "@consus/node-core";
import {NextFunction, Response} from "express";
import {ProfileService} from "./profile.service";
import {profileMessages} from "./profile.messages";
import {isAdmin} from "../user/admin.middlewares";

/* `isAdmin` no se guarda: sale de la config y viaja con el perfil para que el
   cliente sepa si mostrar las acciones de administrador. */
const withRole = (req: UserRequest, profile: object) => ({...profile, isAdmin: isAdmin(req.user._id)});

const find = async (req: LoggedRequest & UserRequest, res: Response, next: NextFunction) => {
    try {
        res.json(withRole(req, await ProfileService.find(req.user._id)));
    } catch (error) {
        next(error);
    }
};

const save = async (req: LoggedRequest & UserRequest, res: Response, next: NextFunction) => {
    try {
        res.json(success(profileMessages.UPDATED_SUCCESSFULLY, withRole(req, await ProfileService.save(req.user._id, req.body))));
    } catch (error) {
        next(error);
    }
};

export const profileController = {find, save};
