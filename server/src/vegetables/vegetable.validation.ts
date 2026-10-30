import Joi from "joi";
import {photoSchema} from "../shared/validation.schemas";

const requiredFields = ['name', 'avg', 'large', 'small', 'places', 'maxDays'];

const grams = Joi.number().positive().max(10000);

const schemaToUpdate = Joi.object({
    name: Joi.string().trim().max(120),
    avg: grams,
    large: grams,
    small: grams,
    places: Joi.array().min(1).unique().items(Joi.string().valid('heladera', 'alacena')),
    method: Joi.string().trim().max(500).allow(''),
    maxTime: Joi.string().trim().max(200).allow(''),
    maxDays: Joi.number().integer().min(1).max(3650),
    photo: photoSchema,
});

const schemaToCreate = schemaToUpdate.fork(requiredFields, field => field.required());

export const vegetableValidationSchema = (forCreation: boolean) => forCreation ? schemaToCreate : schemaToUpdate;
