import {Document, model, Schema} from 'mongoose';
import {Vegetable} from "./vegetable.interface";

export const VegetableSchema: Schema = new Schema(
    {
        name: {type: String, required: true, unique: true},
        avg: {type: Number, required: true},
        large: {type: Number, required: true},
        small: {type: Number, required: true},
        places: {type: [{type: String, enum: ['heladera', 'alacena']}], default: []},
        method: {type: String, default: ''},
        maxTime: {type: String, default: ''},
        maxDays: {type: Number, required: true},
        photo: {type: String, default: null},
    },
    {timestamps: true}
);

export const VegetableModel = model<Vegetable & Document>('Vegetable', VegetableSchema, 'vegetables');
