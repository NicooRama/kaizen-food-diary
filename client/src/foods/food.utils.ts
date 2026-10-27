import {Fodmap, Food, FoodUnit, Item, Totals} from "./food.interface";
import {decimal, num} from "../shared/format.utils";
import {Intent} from "../shared/intent.utils";

export const FOD: Record<Fodmap, { label: string, intent: Intent }> = {
    ok: {label: 'Apto', intent: 'success'},
    limitar: {label: 'Limitar', intent: 'warning'},
    evitar: {label: 'Evitar', intent: 'danger'},
};

export const UNIT_OPTIONS: { value: FoodUnit, label: string }[] = [
    {value: 'g', label: 'g'},
    {value: 'ml', label: 'ml'},
    {value: 'u', label: 'unidad'},
];

/* Lo que se muestra cuando un registro apunta a un ingrediente borrado: el
   registro sigue existiendo, solo que ya no suma. */
export const DELETED_FOOD: Food = {_id: '', name: 'Ingrediente eliminado', unit: 'g', kcal: 0, p: 0, c: 0, g: 0, fodmap: 'ok'};

export type FoodLookup = (id: string) => Food;

const per = (f: Food) => f.unit === 'u' ? 1 : 100;

export const calc = (items: Item[] | undefined, food: FoodLookup): Totals => {
    const t = {kcal: 0, p: 0, c: 0, g: 0};
    (items || []).forEach(it => {
        const f = food(it.foodId), k = num(it.qty) / per(f);
        t.kcal += f.kcal * k;
        t.p += f.p * k;
        t.c += f.c * k;
        t.g += f.g * k;
    });
    return t;
};

export const unitTxt = (f: Food, q: number | string) => f.unit === 'u' ? (num(q) === 1 ? 'unidad' : 'unidades') : f.unit;

/* "3 huevo ×3 · 80 g pan…": la línea de ingredientes de una tarjeta. */
export const ingredientsLine = (items: Item[], food: FoodLookup) => items.map(it => {
    const f = food(it.foodId);
    return f.unit === 'u'
        ? f.name.toLowerCase() + (num(it.qty) === 1 ? '' : ' ×' + decimal(it.qty))
        : it.qty + ' ' + f.unit + ' ' + f.name.toLowerCase();
}).join(' · ');

export const isIncomplete = (f: Pick<Food, 'kcal' | 'p' | 'c' | 'g'>) => !f.kcal && !f.p && !f.c && !f.g;
export const missingWeight = (f: Food) => f.unit === 'u' && !num(f.unitWeight);

export const perLabel = (f: Pick<Food, 'unit' | 'unitWeight'>) => f.unit === 'u'
    ? 'por unidad' + (num(f.unitWeight) ? ' (' + f.unitWeight + ' g)' : '')
    : 'cada 100 ' + f.unit;

export const defaultQty = (f: Food) => f.unit === 'u' ? 1 : 100;

export interface QuickFood {
    name: string;
    unit: FoodUnit;
    kcal: number;
    p: number;
    c: number;
    g: number;
}

/**
 * Lee la carga rápida: «Nombre: kcal proteína carbos grasas [u|g|ml]».
 *
 * Los valores son opcionales — «Queso reggianito» solo ya crea el ingrediente — y
 * la unidad puede ir en cualquier lugar después de los dos puntos.
 */
export const parseQuick = (line: string, unit: FoodUnit): QuickFood => {
    const k = line.indexOf(':');
    const name = (k >= 0 ? line.slice(0, k) : line).trim();
    const rest = k >= 0 ? line.slice(k + 1) : '';
    let u = unit;
    const nums: number[] = [];
    rest.trim().split(/\s+/).filter(Boolean).forEach(t => {
        const l = t.toLowerCase();
        if (['u', 'un', 'unidad', 'unidades'].includes(l)) u = 'u';
        else if (l === 'g' || l === 'gr') u = 'g';
        else if (l === 'ml') u = 'ml';
        else {
            const v = Number(l.replace(',', '.'));
            if (!isNaN(v)) nums.push(v);
        }
    });
    return {name, unit: u, kcal: nums[0] || 0, p: nums[1] || 0, c: nums[2] || 0, g: nums[3] || 0};
};
