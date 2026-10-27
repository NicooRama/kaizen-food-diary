export type TrainingType = 'descanso' | 'pesas' | 'cardio';

export interface DietGoals {
    kcal: number;
    p: number;
    c: number;
    g: number;
}

/** Una comida del día dentro de la dieta, con sus opciones intercambiables. */
export interface DietMeal {
    /** `des`/`alm`/`mer`/`cen` para las cuatro de siempre; un id propio para las agregadas. */
    key: string;
    name: string;
    time: string;
    target: number;
    intent: string;
    options: string[];
}

export interface Diet {
    _id?: string;
    userId: string;
    name: string;
    objective: string;
    goals: DietGoals;
    meals: DietMeal[];
    /** Día de la semana (0 = domingo) → tipo de entrenamiento. Lo que falta es descanso. */
    training: Record<string, TrainingType>;
    notes: string;
}
