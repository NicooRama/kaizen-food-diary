import {Document, model, Schema} from 'mongoose';
import {Entry} from "./entry.interface";
import {ItemSchema} from "../dishes/dish.model";

export const EntrySchema: Schema = new Schema(
    {
        userId: {type: String, required: true},
        date: {type: String, required: true},
        time: {type: String, required: true},
        occ: {type: String, required: true},
        dishId: {type: String, default: null},
        items: {type: [ItemSchema], default: []},
        note: {type: String, default: ''},
    },
    {timestamps: true}
);

EntrySchema.index({userId: 1, date: 1}, {name: 'by_user_date'});

export const EntryModel = model<Entry & Document>('Entry', EntrySchema, 'entries');
