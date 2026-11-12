export const UTENSIL_TYPES = ['olla', 'sarten', 'fuente', 'plato', 'bowl', 'taza', 'vaso', 'cuchara', 'tupper', 'otro'] as const;

export type UtensilType = typeof UTENSIL_TYPES[number];

/**
 * Un utensilio de cocina con su peso vacío (la tara). Sirve para pesar la
 * comida dentro de la olla o el tupper y descontar lo que pesa el recipiente.
 */
export interface Utensil {
    _id?: string;
    userId: string;
    name: string;
    type: UtensilType;
    /** Peso vacío, en gramos. */
    weight: number;
    detail: string;
    /** Link de consus-storage (o la foto como vino, si el servicio falló). */
    photo?: string | null;
}
