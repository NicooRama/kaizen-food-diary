import {useMemo} from "react";
import {useActiveDiet} from "../diets/diet.hooks";
import {useFoodLookup, useFoods} from "../foods/food.hooks";
import {useDishes, useDishLookup} from "../dishes/dish.hooks";
import {DiaryContext} from "./diary.logic";

/**
 * Lo que necesitan las reglas del diario: la dieta activa y cómo resolver
 * ingredientes y platos. `undefined` mientras carga o si todavía no hay dieta.
 */
export const useDiaryContext = (): [DiaryContext | undefined, boolean] => {
    const [diet, dietLoading] = useActiveDiet();
    const [, foodsLoading] = useFoods();
    const [, dishesLoading] = useDishes();
    const food = useFoodLookup();
    const dish = useDishLookup();
    const ctx = useMemo(() => diet ? {diet, food, dish} : undefined, [diet, food, dish]);
    return [ctx, dietLoading || foodsLoading || dishesLoading];
};
