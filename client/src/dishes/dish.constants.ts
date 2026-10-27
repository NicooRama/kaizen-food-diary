import {DishCategory} from "./dish.interface";
import {Intent} from "../shared/intent.utils";

/* Las cuatro categorías en que se archiva un plato, con su color. Una dieta
   puede agregar comidas propias, pero los platos viven siempre en una de estas. */
export const DISH_CATS: { id: DishCategory, name: string, time: string, target: number, intent: Intent }[] = [
    {id: 'des', name: 'Desayuno', time: '10:00', target: 650, intent: 'warning'},
    {id: 'alm', name: 'Almuerzo', time: '14:00', target: 800, intent: 'brand'},
    {id: 'mer', name: 'Merienda', time: '17:30', target: 550, intent: 'info'},
    {id: 'cen', name: 'Cena', time: '21:30', target: 700, intent: 'success'},
];

export const catOf = (id: string) => DISH_CATS.find(o => o.id === id) || DISH_CATS[0];
