import {NextFunction, Response} from "express";
import {LoggedRequest} from "@consus/node-core";
import {Types} from "mongoose";
import {storageService} from "./storage.service";
import {logger} from "../core/logger";

/**
 * Antes de guardar, sube `req.body.photo` a consus-storage y lo reemplaza por su
 * link. Sirve para una foto subida a mano (data URL), una de Google Imágenes o
 * de Open Food Facts (link externo) y una generada con IA.
 *
 * En un PATCH, si la foto es la misma que ya tiene el documento no se vuelve a subir.
 * Si consus-storage no está configurado o falla, la foto se guarda como vino:
 * el usuario no pierde lo que eligió.
 */
export const uploadPhoto = (model, folder: string) => async (req: LoggedRequest, res: Response, next: NextFunction) => {
    const photo: string | null | undefined = req.body.photo;
    if (!photo || !storageService.isConfigured()) return next();

    let _id = req.params.id;
    if (_id) {
        const current = await model.findById(_id).select('photo').lean().catch(() => null);
        if (current?.photo === photo) return next();
    } else {
        _id = new Types.ObjectId().toString();
        req.body._id = _id;
    }

    try {
        req.body.photo = await storageService.uploadPhoto(_id, photo, folder);
    } catch (error) {
        logger.error('Error found on photo upload', {req, error, params: {_id, folder}});
    }
    next();
};
