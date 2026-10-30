export type StoragePlace = 'heladera' | 'alacena';

/* Una verdura de la guía: pesos por unidad en gramos y cómo guardarla. */
export interface Vegetable {
    _id: string;
    name: string;
    avg: number;
    large: number;
    small: number;
    places: StoragePlace[];
    method: string;
    maxTime: string;
    /* Lo que dura en el lugar principal, para ordenar y filtrar por duración. */
    maxDays: number;
    photo?: string | null;
}

export type VegetablePayload = Omit<Vegetable, '_id'>;
