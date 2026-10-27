/**
 * Lo que pertenece al día y no a una comida: las observaciones, los hábitos
 * tildados y las opciones que se cambiaron sobre la sugerencia del plan.
 */
export interface Day {
    userId: string;
    date: string;
    note: string;
    /** id del hábito → cumplido. */
    habits: Record<string, boolean>;
    /** comida (`des`, `alm`, …) → plato elegido para ese día. */
    overrides: Record<string, string>;
}

export type DayChanges = Partial<Pick<Day, 'note' | 'habits' | 'overrides'>>;
