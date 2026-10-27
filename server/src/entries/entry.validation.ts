import Joi from "joi";
import {validateOwnership} from "@consus/node-core";
import {EntryModel} from "./entry.model";
import {dateSchema, itemSchema, objectIdSchema, timeSchema} from "../shared/validation.schemas";

export const validateEntryOwnership = validateOwnership(EntryModel);

/* Un registro siempre se manda completo (crear y editar): es una foto de lo que
   se comió, no algo que se completa de a partes. */
export const entryValidationSchema = Joi.object({
    date: dateSchema.required(),
    time: timeSchema.required(),
    occ: Joi.string().max(40).required(),
    dishId: objectIdSchema.allow(null).required(),
    items: Joi.array().max(60).items(itemSchema).required(),
    note: Joi.string().max(2000).allow('').required(),
});
