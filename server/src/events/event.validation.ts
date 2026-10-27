import Joi from "joi";
import {validateOwnership} from "@consus/node-core";
import {EventModel} from "./event.model";
import {dateSchema, timeSchema} from "../shared/validation.schemas";
import {EVENT_TYPES} from "../shared/meal.constants";

export const validateEventOwnership = validateOwnership(EventModel);

const requiredFields = ['date', 'time', 'type'];

const schemaToUpdate = Joi.object({
    date: dateSchema,
    time: timeSchema,
    type: Joi.string().valid(...EVENT_TYPES),
    title: Joi.string().max(200).allow(''),
    value: Joi.string().max(40).allow(''),
    detail: Joi.string().max(2000).allow(''),
});

const schemaToCreate = schemaToUpdate.fork(requiredFields, field => field.required());

export const eventValidationSchema = (forCreation: boolean) => forCreation ? schemaToCreate : schemaToUpdate;
