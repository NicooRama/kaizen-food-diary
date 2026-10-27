export type EventType = 'entreno' | 'peso' | 'suple' | 'digestion' | 'libre';

/**
 * Algo del día que no es una comida: un entrenamiento, una pesada, un
 * suplemento, una molestia digestiva.
 *
 * `value` es texto a propósito: según el tipo es un peso ("64,2"), una duración
 * ("90"), una dosis ("5 g") o una intensidad ("2").
 */
export interface DiaryEvent {
    _id?: string;
    userId: string;
    date: string;
    time: string;
    type: EventType;
    title: string;
    value: string;
    detail: string;
}
