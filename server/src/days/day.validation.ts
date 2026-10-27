import Joi from "joi";
import {dateSchema, objectIdSchema} from "../shared/validation.schemas";

export const dayParamsSchema = Joi.object({
    date: dateSchema.required(),
});

export const dayValidationSchema = Joi.object({
    note: Joi.string().max(4000).allow(''),
    habits: Joi.object().pattern(Joi.string().max(40), Joi.boolean()),
    /* `null` saca el cambio y la comida vuelve a la sugerencia del plan. */
    overrides: Joi.object().pattern(Joi.string().max(40), objectIdSchema.allow(null)),
});
