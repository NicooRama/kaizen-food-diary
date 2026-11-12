import Joi from "joi";
import {validateOwnership} from "@consus/node-core";
import {UtensilModel} from "./utensil.model";
import {UTENSIL_TYPES} from "./utensil.interface";
import {photoSchema} from "../shared/validation.schemas";

export const validateUtensilOwnership = validateOwnership(UtensilModel);

const requiredFields = ['name', 'weight'];

const schemaToUpdate = Joi.object({
    name: Joi.string().trim().max(120),
    type: Joi.string().valid(...UTENSIL_TYPES),
    weight: Joi.number().min(0).max(50000),
    detail: Joi.string().max(500).allow(''),
    photo: photoSchema,
});

const schemaToCreate = schemaToUpdate.fork(requiredFields, field => field.required());

export const utensilValidationSchema = (forCreation: boolean) => forCreation ? schemaToCreate : schemaToUpdate;
