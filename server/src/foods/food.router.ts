import {Router} from "express";
import {addUserToBody, validateBody} from "@consus/node-core";
import {addUserMiddlewares} from "../user/user.middlewares";
import {uploadPhoto} from "../shared/photo.middlewares";
import {storageFolders} from "../shared/storage.service";
import {FoodModel} from "./food.model";
import {foodController} from "./food.controller";
import {foodBulkValidationSchema, foodValidationSchema, validateFoodOwnership} from "./food.validation";
import {forbidUserIdInBody} from "../shared/owner.middlewares";
import {searchPhotos} from "./food.photos";
import {searchMacros} from "./food.macros";
import {foodPhotoValidationSchema, generateFoodPhoto} from "../shared/ai.photo";

export const foodRouter = Router();

const uploadFoodPhoto = uploadPhoto(FoodModel, storageFolders.foods);

addUserMiddlewares(foodRouter);

foodRouter.get('', [], foodController.allOfUser);
foodRouter.get('/photos', [], searchPhotos);
foodRouter.get('/macros', [], searchMacros);
foodRouter.post('/photo-ai', [validateBody(foodPhotoValidationSchema)], generateFoodPhoto);
foodRouter.post('/bulk', [validateBody(foodBulkValidationSchema), addUserToBody()], foodController.createMany);
foodRouter.post('', [forbidUserIdInBody, validateBody(foodValidationSchema(true)), addUserToBody(), uploadFoodPhoto], foodController.create);
foodRouter.patch('/:id', [validateFoodOwnership, forbidUserIdInBody, validateBody(foodValidationSchema(false)), uploadFoodPhoto], foodController.update);
foodRouter.delete('/:id', [validateFoodOwnership], foodController.remove);
