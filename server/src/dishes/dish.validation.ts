import Joi from "joi";
import {validateOwnership} from "@consus/node-core";
import {DishModel} from "./dish.model";
import {itemSchema, photoSchema} from "../shared/validation.schemas";
import {DISH_CATEGORIES} from "../shared/meal.constants";

export const validateDishOwnership = validateOwnership(DishModel);

const requiredFields = ['name', 'occ'];

const schemaToUpdate = Joi.object({
    code: Joi.string().trim().max(8).allow(''),
    name: Joi.string().trim().max(120),
    occ: Joi.string().valid(...DISH_CATEGORIES),
    items: Joi.array().max(60).items(itemSchema),
    photo: photoSchema,
});

const schemaToCreate = schemaToUpdate.fork(requiredFields, field => field.required());

export const dishValidationSchema = (forCreation: boolean) => forCreation ? schemaToCreate : schemaToUpdate;
