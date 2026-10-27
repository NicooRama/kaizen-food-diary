import {Document, model, Schema} from 'mongoose';
import {Dish} from "./dish.interface";
import {DISH_CATEGORIES} from "../shared/meal.constants";

export const ItemSchema = new Schema({
    foodId: {type: String, required: true},
    qty: {type: Number, required: true},
}, {_id: false});

export const DishSchema: Schema = new Schema(
    {
        userId: {type: String, required: true, index: true},
        code: {type: String, default: ''},
        name: {type: String, required: true},
        occ: {type: String, enum: DISH_CATEGORIES, default: 'des'},
        items: {type: [ItemSchema], default: []},
        photo: {type: String, default: null},
    },
    {timestamps: true}
);

export const DishModel = model<Dish & Document>('Dish', DishSchema, 'dishes');
