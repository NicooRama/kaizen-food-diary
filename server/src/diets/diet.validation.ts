import Joi from "joi";
import {validateOwnership} from "@consus/node-core";
import {DietModel} from "./diet.model";
import {objectIdSchema, timeSchema} from "../shared/validation.schemas";
import {INTENTS, TRAINING_TYPES} from "../shared/meal.constants";

export const validateDietOwnership = validateOwnership(DietModel);

const mealSchema = Joi.object({
    key: Joi.string().max(40).required(),
    name: Joi.string().trim().max(60).allow('').required(),
    time: timeSchema.required(),
    target: Joi.number().min(0).max(10000).required(),
    intent: Joi.string().valid(...INTENTS).required(),
    options: Joi.array().max(40).items(objectIdSchema).required(),
});

const requiredFields = ['name'];

const schemaToUpdate = Joi.object({
    name: Joi.string().trim().max(80),
    objective: Joi.string().max(400).allow(''),
    goals: Joi.object({
        kcal: Joi.number().min(0).max(20000).required(),
        p: Joi.number().min(0).max(2000).required(),
        c: Joi.number().min(0).max(2000).required(),
        g: Joi.number().min(0).max(2000).required(),
    }),
    meals: Joi.array().max(12).items(mealSchema),
    training: Joi.object().pattern(Joi.string().valid('0', '1', '2', '3', '4', '5', '6'), Joi.string().valid(...TRAINING_TYPES)),
    notes: Joi.string().max(4000).allow(''),
});

const schemaToCreate = schemaToUpdate.fork(requiredFields, field => field.required());

export const dietValidationSchema = (forCreation: boolean) => forCreation ? schemaToCreate : schemaToUpdate;
