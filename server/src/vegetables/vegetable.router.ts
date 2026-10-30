import {Router} from "express";
import {validateBody} from "@consus/node-core";
import {addUserMiddlewares} from "../user/user.middlewares";
import {requireAdmin} from "../user/admin.middlewares";
import {uploadPhoto} from "../shared/photo.middlewares";
import {storageFolders} from "../shared/storage.service";
import {VegetableModel} from "./vegetable.model";
import {vegetableController} from "./vegetable.controller";
import {vegetableValidationSchema} from "./vegetable.validation";

export const vegetableRouter = Router();

/* Buscar y generar la foto usa los mismos endpoints que los ingredientes
   (`/foods/photos` y `/foods/photo-ai`): acá solo se sube la elegida. */
const uploadVegetablePhoto = uploadPhoto(VegetableModel, storageFolders.vegetables);

/* La guía es igual para todos: cualquiera con sesión la consulta, pero solo un
   administrador la cambia. */
addUserMiddlewares(vegetableRouter);

vegetableRouter.get('', [], vegetableController.all);
vegetableRouter.post('', [requireAdmin, validateBody(vegetableValidationSchema(true)), uploadVegetablePhoto], vegetableController.create);
vegetableRouter.patch('/:id', [requireAdmin, validateBody(vegetableValidationSchema(false)), uploadVegetablePhoto], vegetableController.update);
vegetableRouter.delete('/:id', [requireAdmin], vegetableController.remove);
