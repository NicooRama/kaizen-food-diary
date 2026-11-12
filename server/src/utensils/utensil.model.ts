import {Document, model, Schema} from 'mongoose';
import {Utensil, UTENSIL_TYPES} from "./utensil.interface";

export const UtensilSchema: Schema = new Schema(
    {
        userId: {type: String, required: true, index: true},
        name: {type: String, required: true},
        type: {type: String, enum: UTENSIL_TYPES, default: 'otro'},
        weight: {type: Number, required: true},
        detail: {type: String, default: ''},
        photo: {type: String, default: null},
    },
    {timestamps: true}
);

export const UtensilModel = model<Utensil & Document>('Utensil', UtensilSchema, 'utensils');
