import {Router} from "express";
import {validateBody} from "@consus/node-core";
import {addUserMiddlewares} from "../user/user.middlewares";
import {entryController} from "./entry.controller";
import {entryValidationSchema, validateEntryOwnership} from "./entry.validation";

export const entryRouter = Router();

addUserMiddlewares(entryRouter);

/* El listado no está acá: los registros se leen junto con eventos y días en
   `GET /food-diary/api/diary`. */
entryRouter.post('', [validateBody(entryValidationSchema)], entryController.create);
entryRouter.put('/:id', [validateEntryOwnership, validateBody(entryValidationSchema)], entryController.update);
entryRouter.delete('/:id', [validateEntryOwnership], entryController.remove);
