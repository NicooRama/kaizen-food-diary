export type TrainingType = 'descanso' | 'pesas' | 'cardio';

export interface DietGoals {
    kcal: number;
    p: number;
    c: number;
    g: number;
}

/** Una comida del día dentro de la dieta, con sus opciones intercambiables (ids de platos). */
export interface DietMeal {
    key: string;
    name: string;
    time: string;
    target: number;
    intent: string;
    options: string[];
}

export interface Diet {
    _id: string;
    name: string;
    objective: string;
    goals: DietGoals;
    meals: DietMeal[];
    /** Día de la semana ("0" = domingo) → entrenamiento. Lo que falta es descanso. */
    training: Record<string, TrainingType>;
    notes: string;
}

export type DietPayload = Omit<Diet, '_id'>;
