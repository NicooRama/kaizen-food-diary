import {Router} from "express";
import {validateBody} from "@consus/node-core";
import {addUserMiddlewares} from "../user/user.middlewares";
import {profileController} from "./profile.controller";
import {profileValidationSchema} from "./profile.validation";

export const profileRouter = Router();

addUserMiddlewares(profileRouter);

profileRouter.get('', [], profileController.find);
/* PATCH: cada pantalla manda solo lo que cambia (activar una dieta no toca los pesos). */
profileRouter.patch('', [validateBody(profileValidationSchema)], profileController.save);
