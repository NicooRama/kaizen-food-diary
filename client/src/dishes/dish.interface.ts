import {Item} from "../foods/food.interface";

export type DishCategory = 'des' | 'alm' | 'mer' | 'cen';

/** Una opción de comida: receta con ingredientes y cantidades. */
export interface Dish {
    _id: string;
    code: string;
    name: string;
    occ: DishCategory;
    items: Item[];
    photo?: string | null;
}

export type DishPayload = Omit<Dish, '_id'>;
