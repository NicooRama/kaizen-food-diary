import {DishCategory} from "../shared/meal.constants";

export interface DishItem {
    foodId: string;
    qty: number;
}

/** Una opción de comida: una receta con sus ingredientes y cantidades. */
export interface Dish {
    _id?: string;
    userId: string;
    /** Código corto ("D1", "A3") que se ve en el mosaico cuando no hay foto. */
    code: string;
    name: string;
    occ: DishCategory;
    items: DishItem[];
    photo?: string | null;
}
