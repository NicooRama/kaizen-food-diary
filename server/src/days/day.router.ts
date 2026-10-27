import {NextFunction, Response, Router} from "express";
import {UserRequest, validateBody, validateParams} from "@consus/node-core";
import {addUserMiddlewares} from "../user/user.middlewares";
import {dayParamsSchema, dayValidationSchema} from "./day.validation";
import {saveDay} from "./day.service";

export const dayRouter = Router();

addUserMiddlewares(dayRouter);

dayRouter.patch('/:date', [validateParams(dayParamsSchema), validateBody(dayValidationSchema)],
    async (req: UserRequest, res: Response, next: NextFunction) => {
        try {
            res.json(await saveDay(req.user._id, req.params.date, req.body));
        } catch (error) {
            next(error);
        }
    });
