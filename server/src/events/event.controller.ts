import {ApiController, apiLogging, UserRequest} from "@consus/node-core";
import {NextFunction, Response} from "express";
import {EventModel} from "./event.model";
import {eventMessages} from "./event.messages";
import {logger} from "../core/logger";

export const eventController: any = ApiController(EventModel, {
    created: eventMessages.SAVE_SUCCESSFULLY,
    updated: eventMessages.UPDATED_SUCCESSFULLY,
    removed: eventMessages.REMOVED_SUCCESSFULLY,
    notFound: eventMessages.NOT_FOUND,
}, apiLogging(logger, 'Event'));

/* Los pesos se piden todos juntos y sin rango: la curva de Progreso necesita la
   historia completa, y son tres pesadas por semana. */
eventController.weights = async (req: UserRequest, res: Response, next: NextFunction) => {
    try {
        res.json(await EventModel.find({userId: req.user._id, type: 'peso'})
            .sort({date: 1, time: 1}).select('-__v').lean());
    } catch (error) {
        next(error);
    }
};
