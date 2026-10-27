import {Router} from "express";
import {addUserToBody, validateBody} from "@consus/node-core";
import {addUserMiddlewares} from "../user/user.middlewares";
import {dietController} from "./diet.controller";
import {dietValidationSchema, validateDietOwnership} from "./diet.validation";
import {forbidUserIdInBody} from "../shared/owner.middlewares";

export const dietRouter = Router();

addUserMiddlewares(dietRouter);

dietRouter.get('', [], dietController.allOfUser);
dietRouter.post('', [forbidUserIdInBody, validateBody(dietValidationSchema(true)), addUserToBody()], dietController.create);
dietRouter.patch('/:id', [validateDietOwnership, forbidUserIdInBody, validateBody(dietValidationSchema(false))], dietController.update);
dietRouter.delete('/:id', [validateDietOwnership], dietController.remove);
