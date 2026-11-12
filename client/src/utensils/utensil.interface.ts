export type UtensilType = 'olla' | 'sarten' | 'fuente' | 'plato' | 'bowl' | 'taza' | 'vaso' | 'cuchara' | 'tupper' | 'otro';

/** Un utensilio de cocina con su peso vacío, para descontarlo al pesar comida. */
export interface Utensil {
    _id: string;
    name: string;
    type: UtensilType;
    /** Peso vacío, en gramos. */
    weight: number;
    detail: string;
    /** Link de consus-storage; al guardar se manda como data URL y el server la sube. */
    photo?: string | null;
}

export type UtensilPayload = Omit<Utensil, '_id'>;
