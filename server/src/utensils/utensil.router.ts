import {Router} from "express";
import {addUserToBody, validateBody} from "@consus/node-core";
import {addUserMiddlewares} from "../user/user.middlewares";
import {uploadPhoto} from "../shared/photo.middlewares";
import {storageFolders} from "../shared/storage.service";
import {UtensilModel} from "./utensil.model";
import {utensilController} from "./utensil.controller";
import {utensilValidationSchema, validateUtensilOwnership} from "./utensil.validation";
import {forbidUserIdInBody} from "../shared/owner.middlewares";

export const utensilRouter = Router();

/* La foto se sube a consus-storage antes de guardar y en Mongo queda solo el link. */
const uploadUtensilPhoto = uploadPhoto(UtensilModel, storageFolders.utensils);

addUserMiddlewares(utensilRouter);

utensilRouter.get('', [], utensilController.allOfUser);
utensilRouter.post('', [forbidUserIdInBody, validateBody(utensilValidationSchema(true)), addUserToBody(), uploadUtensilPhoto], utensilController.create);
utensilRouter.patch('/:id', [validateUtensilOwnership, forbidUserIdInBody, validateBody(utensilValidationSchema(false)), uploadUtensilPhoto], utensilController.update);
utensilRouter.delete('/:id', [validateUtensilOwnership], utensilController.remove);
