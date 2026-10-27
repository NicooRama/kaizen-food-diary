import {Router} from "express";
import {addUserToBody, validateBody} from "@consus/node-core";
import {addUserMiddlewares} from "../user/user.middlewares";
import {uploadPhoto} from "../shared/photo.middlewares";
import {storageFolders} from "../shared/storage.service";
import {DishModel} from "./dish.model";
import {dishController} from "./dish.controller";
import {dishValidationSchema, validateDishOwnership} from "./dish.validation";
import {forbidUserIdInBody} from "../shared/owner.middlewares";
import {dishPhotoValidationSchema, generateDishPhoto} from "../shared/ai.photo";

export const dishRouter = Router();

const uploadDishPhoto = uploadPhoto(DishModel, storageFolders.dishes);

addUserMiddlewares(dishRouter);

dishRouter.get('', [], dishController.allOfUser);
dishRouter.post('/photo-ai', [validateBody(dishPhotoValidationSchema)], generateDishPhoto);
dishRouter.post('', [forbidUserIdInBody, validateBody(dishValidationSchema(true)), addUserToBody(), uploadDishPhoto], dishController.create);
dishRouter.patch('/:id', [validateDishOwnership, forbidUserIdInBody, validateBody(dishValidationSchema(false)), uploadDishPhoto], dishController.update);
dishRouter.delete('/:id', [validateDishOwnership], dishController.remove);
