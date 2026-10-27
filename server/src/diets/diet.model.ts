import {Document, model, Schema} from 'mongoose';
import {Diet} from "./diet.interface";

const MealSchema = new Schema({
    key: {type: String, required: true},
    name: {type: String, default: ''},
    time: {type: String, default: '12:00'},
    target: {type: Number, default: 0},
    intent: {type: String, default: 'neutral'},
    options: {type: [String], default: []},
}, {_id: false});

export const DietSchema: Schema = new Schema(
    {
        userId: {type: String, required: true, index: true},
        name: {type: String, required: true},
        objective: {type: String, default: ''},
        goals: {
            kcal: {type: Number, default: 2000},
            p: {type: Number, default: 100},
            c: {type: Number, default: 250},
            g: {type: Number, default: 65},
        },
        meals: {type: [MealSchema], default: []},
        training: {type: Schema.Types.Mixed, default: {}},
        notes: {type: String, default: ''},
    },
    /* `minimize: false`: una dieta sin días de entrenamiento guarda `training: {}`
       en vez de perder el campo. */
    {timestamps: true, minimize: false}
);

export const DietModel = model<Diet & Document>('Diet', DietSchema, 'diets');
