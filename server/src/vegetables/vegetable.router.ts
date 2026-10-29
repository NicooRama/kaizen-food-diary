import {Router} from "express";
import {validateBody} from "@consus/node-core";
import {addUserMiddlewares} from "../user/user.middlewares";
import {requireAdmin} from "../user/admin.middlewares";
import {vegetableController} from "./vegetable.controller";
import {vegetableValidationSchema} from "./vegetable.validation";

export const vegetableRouter = Router();

/* La guía es igual para todos: cualquiera con sesión la consulta, pero solo un
   administrador la cambia. */
addUserMiddlewares(vegetableRouter);

vegetableRouter.get('', [], vegetableController.all);
vegetableRouter.post('', [requireAdmin, validateBody(vegetableValidationSchema(true))], vegetableController.create);
vegetableRouter.patch('/:id', [requireAdmin, validateBody(vegetableValidationSchema(false))], vegetableController.update);
vegetableRouter.delete('/:id', [requireAdmin], vegetableController.remove);
