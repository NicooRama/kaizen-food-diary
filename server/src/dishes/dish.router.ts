import {Router} from "express";
import {addUserToBody, validateBody} from "@consus/node-core";
import {addUserMiddlewares} from "../user/user.middlewares";
import {dishController} from "./dish.controller";
import {dishValidationSchema, validateDishOwnership} from "./dish.validation";
import {forbidUserIdInBody} from "../shared/owner.middlewares";
import {dishPhotoValidationSchema, generateDishPhoto} from "../shared/ai.photo";

export const dishRouter = Router();

addUserMiddlewares(dishRouter);

dishRouter.get('', [], dishController.allOfUser);
dishRouter.post('/photo-ai', [validateBody(dishPhotoValidationSchema)], generateDishPhoto);
dishRouter.post('', [forbidUserIdInBody, validateBody(dishValidationSchema(true)), addUserToBody()], dishController.create);
dishRouter.patch('/:id', [validateDishOwnership, forbidUserIdInBody, validateBody(dishValidationSchema(false))], dishController.update);
dishRouter.delete('/:id', [validateDishOwnership], dishController.remove);
