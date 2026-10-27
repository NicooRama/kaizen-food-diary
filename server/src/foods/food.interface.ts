export type FoodUnit = 'g' | 'ml' | 'u';
export type Fodmap = 'ok' | 'limitar' | 'evitar';

/**
 * Un ingrediente de la despensa.
 *
 * Los valores son cada 100 g / 100 ml, o por unidad cuando `unit` es `u`. En ese
 * caso `unitWeight` dice cuánto pesa cada unidad, para poder comparar porciones.
 */
export interface Food {
    _id?: string;
    userId: string;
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
