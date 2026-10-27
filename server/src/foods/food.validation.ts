import Joi from "joi";
import {validateOwnership} from "@consus/node-core";
import {FoodModel} from "./food.model";
import {photoSchema} from "../shared/validation.schemas";

export const validateFoodOwnership = validateOwnership(FoodModel);

const requiredFields = ['name'];

const schemaToUpdate = Joi.object({
    name: Joi.string().trim().max(120),
    unit: Joi.string().valid('g', 'ml', 'u'),
    /* Medido por unidad, sin el peso de cada una no se pueden comparar porciones. */
    unitWeight: Joi.when('unit', {
        is: 'u',
        then: Joi.number().positive().max(10000).required(),
        otherwise: Joi.number().positive().max(10000).allow(null),
    }),
    kcal: Joi.number().min(0).max(10000),
    p: Joi.number().min(0).max(1000),
    c: Joi.number().min(0).max(1000),
    g: Joi.number().min(0).max(1000),
    fodmap: Joi.string().valid('ok', 'limitar', 'evitar'),
    photo: photoSchema,
});

const schemaToCreate = schemaToUpdate.fork(requiredFields, field => field.required());

export const foodValidationSchema = (forCreation: boolean) => forCreation ? schemaToCreate : schemaToUpdate;

/* La carga rápida ("Pegar lista") crea ingredientes sin valores ni peso: se
   completan después. Por eso no exige `unitWeight`. */
export const foodBulkValidationSchema = Joi.array().min(1).max(200).items(Joi.object({
    name: Joi.string().trim().max(120).required(),
    unit: Joi.string().valid('g', 'ml', 'u'),
    kcal: Joi.number().min(0).max(10000),
    p: Joi.number().min(0).max(1000),
    c: Joi.number().min(0).max(1000),
    g: Joi.number().min(0).max(1000),
}));
