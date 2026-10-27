import {Router} from "express";
import {addUserToBody, validateBody} from "@consus/node-core";
import {addUserMiddlewares} from "../user/user.middlewares";
import {eventController} from "./event.controller";
import {eventValidationSchema, validateEventOwnership} from "./event.validation";
import {forbidUserIdInBody} from "../shared/owner.middlewares";

export const eventRouter = Router();

addUserMiddlewares(eventRouter);

eventRouter.get('/weights', [], eventController.weights);
eventRouter.post('', [forbidUserIdInBody, validateBody(eventValidationSchema(true)), addUserToBody()], eventController.create);
eventRouter.patch('/:id', [validateEventOwnership, forbidUserIdInBody, validateBody(eventValidationSchema(false))], eventController.update);
eventRouter.delete('/:id', [validateEventOwnership], eventController.remove);
