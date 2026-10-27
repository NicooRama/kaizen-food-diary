import Joi from "joi";
import {objectIdSchema} from "../shared/validation.schemas";

export const profileValidationSchema = Joi.object({
    startWeight: Joi.number().min(20).max(400).allow(null),
    targetWeight: Joi.number().min(20).max(400).allow(null),
    activeDietId: objectIdSchema.allow(null),
});
