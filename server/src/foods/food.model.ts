import {Document, model, Schema} from 'mongoose';
import {Food} from "./food.interface";

export const FoodSchema: Schema = new Schema(
    {
        userId: {type: String, required: true, index: true},
        name: {type: String, required: true},
        unit: {type: String, enum: ['g', 'ml', 'u'], default: 'g'},
        unitWeight: {type: Number, default: null},
        kcal: {type: Number, default: 0},
        p: {type: Number, default: 0},
        c: {type: Number, default: 0},
        g: {type: Number, default: 0},
        fodmap: {type: String, enum: ['ok', 'limitar', 'evitar'], default: 'ok'},
        photo: {type: String, default: null},
    },
    {timestamps: true}
);

export const FoodModel = model<Food & Document>('Food', FoodSchema, 'foods');
