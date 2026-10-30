export type StoragePlace = 'heladera' | 'alacena';

/**
 * Una verdura de la guía de consulta: cuánto pesa por unidad y cómo guardarla.
 *
 * Es información de referencia, igual para todos: no tiene `userId`. Los pesos
 * son en gramos, de la pieza cruda y entera, con cáscara.
 */
export interface Vegetable {
    _id?: string;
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
