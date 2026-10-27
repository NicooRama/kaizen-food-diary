import {Day, DiaryEvent, Entry, EXTRA} from "./diary.interface";
import {Diet, DietMeal, TrainingType} from "../diets/diet.interface";
import {Dish} from "../dishes/dish.interface";
import {calc, FoodLookup} from "../foods/food.utils";
import {Totals} from "../foods/food.interface";
import {addDays, parse} from "../shared/date.utils";
import {Intent} from "../shared/intent.utils";

/**
 * Cuántos días para atrás se miran para rotar las opciones. Con 4 o 5 opciones
 * por comida, cinco semanas alcanzan para saber cuál hace más que no se come.
 * Hoy y el modal de registro piden exactamente este rango: comparten el cache.
 */
const HISTORY_DAYS = 35;
export const historyRange = (date: string): [string, string] => [addDays(date, -HISTORY_DAYS), date];

/**
 * Las reglas del diario, sin React: qué opción toca hoy, cómo se califica cada
 * comida y cuánto del plan se cumplió en un día. Las usan Hoy, el modal de
 * registro y Progreso, así que tienen que dar lo mismo en los tres.
 */

export type DishLookup = (id?: string | null) => Dish | undefined;

export interface DiaryContext {
    diet: Diet;
    food: FoodLookup;
    dish: DishLookup;
}

export const trainingOf = (diet: Diet | undefined, date: string): TrainingType =>
    (diet?.training || {})[String(parse(date).getDay())] || 'descanso';

/**
 * La opción que el plan sugiere para una comida de un día.
 *
 * Si ese día se eligió otra a mano, esa. Si no, la que hace más tiempo que no se
 * come (o nunca): así las opciones rotan solas sin armar un menú semanal fijo.
 * `history` son los registros anteriores que se tengan cargados.
 */
export const plannedDishId = (meal: DietMeal, date: string, day: Day | undefined, history: Entry[]): string | null => {
    const override = day?.overrides?.[meal.key];
    if (override) return override;
    if (!meal.options.length) return null;
    const last: Record<string, string> = {};
    history.forEach(e => {
        if (e.occ === meal.key && e.dishId && e.date < date && (!last[e.dishId] || e.date > last[e.dishId])) {
            last[e.dishId] = e.date;
        }
    });
    return [...meal.options].sort((a, b) => (last[a] || '').localeCompare(last[b] || ''))[0];
};

export interface MealStatus {
    status: string;
    intent: Intent;
    /** Cuánto suma al cumplimiento del día: 1 en la dieta, 0 salteada. */
    score: number;
    pending?: boolean;
}

/* Más de 15% de diferencia con la receta ya no es "la misma comida". */
const ADJUST_TOLERANCE = 0.15;

export const mealStatus = (entry: Entry | undefined, meal: DietMeal, date: string, today: string, ctx: DiaryContext): MealStatus => {
    if (!entry) {
        return date < today
            ? {status: 'Salteada', intent: 'danger', score: 0}
            : {status: 'Pendiente', intent: 'neutral', score: 0, pending: true};
    }
    const dish = ctx.dish(entry.dishId);
    if (!dish) return {status: 'Armada a mano', intent: 'warning', score: 0.5};
    const recipe = calc(dish.items, ctx.food).kcal;
    const diff = Math.abs(calc(entry.items, ctx.food).kcal - recipe) / (recipe || 1);
    if (diff > ADJUST_TOLERANCE) return {status: 'Con ajustes', intent: 'warning', score: 0.75};
    if (meal.options.includes(dish._id)) return {status: 'En la dieta', intent: 'success', score: 1};
    return {status: 'Fuera de la dieta', intent: 'warning', score: 0.75};
};

export interface DayInfo {
    entries: Entry[];
    events: DiaryEvent[];
    tot: Totals;
    /** Cumplimiento del plan, 0 a 100. */
    pct: number;
    /** Comidas que quedaron "en la dieta". */
    done: number;
}

export const dayInfo = (date: string, allEntries: Entry[], allEvents: DiaryEvent[], today: string, ctx: DiaryContext): DayInfo => {
    const entries = allEntries.filter(e => e.date === date);
    const events = allEvents.filter(e => e.date === date).sort((a, b) => a.time.localeCompare(b.time));
    let score = 0, done = 0;
    ctx.diet.meals.forEach(meal => {
        const st = mealStatus(entries.find(e => e.occ === meal.key), meal, date, today, ctx);
        score += st.score;
        if (st.score >= 1) done++;
    });
    const meals = ctx.diet.meals.length || 1;
    return {
        entries,
        events,
        tot: calc(entries.flatMap(e => e.items), ctx.food),
        pct: Math.round(score / meals * 100),
        done,
    };
};

export const isExtra = (e: Entry) => e.occ === EXTRA;
