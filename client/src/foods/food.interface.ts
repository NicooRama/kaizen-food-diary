export type FoodUnit = 'g' | 'ml' | 'u';
export type Fodmap = 'ok' | 'limitar' | 'evitar';

/**
 * Un ingrediente. Valores cada 100 g / 100 ml, o por unidad si `unit` es `u`
 * (y entonces `unitWeight` dice cuánto pesa cada una).
 */
export interface Food {
    _id: string;
    name: string;
    unit: FoodUnit;
    unitWeight?: number | null;
    kcal: number;
    p: number;
    c: number;
    g: number;
    fodmap: Fodmap;
    photo?: string | null;
}

export type FoodPayload = Omit<Food, '_id'>;

/** Una línea de receta o de registro: qué ingrediente y cuánto. */
export interface Item {
    foodId: string;
    qty: number;
}

export interface Totals {
    kcal: number;
    p: number;
    c: number;
    g: number;
}
