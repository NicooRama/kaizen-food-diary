/* Las cuatro categorías de plato. Una dieta puede sumar comidas propias
   ("Colación"), pero un plato se archiva siempre en una de estas. */
export const DISH_CATEGORIES = ['des', 'alm', 'mer', 'cen'] as const;
export type DishCategory = typeof DISH_CATEGORIES[number];

/* `extra` es lo que se come fuera de las comidas del plan: un picoteo. */
export const EXTRA_OCCASION = 'extra';

export const INTENTS = ['brand', 'success', 'warning', 'danger', 'info', 'neutral'] as const;

export const TRAINING_TYPES = ['descanso', 'pesas', 'cardio'] as const;

export const EVENT_TYPES = ['entreno', 'peso', 'suple', 'digestion', 'libre'] as const;
