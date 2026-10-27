import {NextFunction, Response, Router} from "express";
import Joi from "joi";
import {UserRequest} from "@consus/node-core";
import {constants} from "http2";
import {ApiError} from "@consus/node-core";
import {addUserMiddlewares} from "../user/user.middlewares";
import {dateSchema} from "../shared/validation.schemas";
import {EntryModel} from "../entries/entry.model";
import {EventModel} from "../events/event.model";
import {DayModel} from "../days/day.model";

export const diaryRouter = Router();

addUserMiddlewares(diaryRouter);

const rangeSchema = Joi.object({
    from: dateSchema.required(),
    to: dateSchema.required(),
});

/* Un año y pico: alcanza para el calendario y la rotación de opciones sin que
   un pedido mal armado traiga la historia entera. */
const MAX_RANGE_DAYS = 400;

const daysBetween = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86400000;

/**
 * Todo lo registrado entre dos fechas (inclusive): comidas, eventos y días.
 *
 * Va en un solo pedido porque ninguna pantalla usa una parte sin las otras: el
 * timeline de Hoy mezcla comidas y eventos, y el calendario de Progreso necesita
 * las comidas para el cumplimiento y los eventos para marcar los entrenamientos.
 */
diaryRouter.get('', async (req: UserRequest, res: Response, next: NextFunction) => {
    const {error, value} = rangeSchema.validate(req.query, {allowUnknown: true});
    if (error || daysBetween(value.from, value.to) < 0 || daysBetween(value.from, value.to) > MAX_RANGE_DAYS) {
        return next(new ApiError(constants.HTTP_STATUS_BAD_REQUEST, 'Invalid range', 'El rango de fechas no es válido'));
    }
    const filter = {userId: req.user._id, date: {$gte: value.from, $lte: value.to}};
    try {
        const [entries, events, days] = await Promise.all([
            EntryModel.find(filter).sort({date: 1, time: 1}).select('-__v').lean(),
            EventModel.find(filter).sort({date: 1, time: 1}).select('-__v').lean(),
            DayModel.find(filter).select('-_id -__v -createdAt -updatedAt').lean(),
        ]);
        res.json({entries, events, days});
    } catch (e) {
        next(e);
    }
});
