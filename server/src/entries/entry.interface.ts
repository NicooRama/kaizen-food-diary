import {DishItem} from "../dishes/dish.interface";

/**
 * Lo que se comió en una comida de un día.
 *
 * Guarda sus propios ingredientes y cantidades en vez de apuntar a la receta: si
 * después se edita el plato, lo que ya se registró no tiene que cambiar.
 * `dishId` queda para saber de qué opción salió (y si se ajustó).
 */
export interface Entry {
    _id?: string;
    userId: string;
    date: string;
    time: string;
    /** La comida de la dieta (`des`, `alm`, … o la key de una agregada) o `extra`. */
    occ: string;
    dishId: string | null;
    items: DishItem[];
    note: string;
}
