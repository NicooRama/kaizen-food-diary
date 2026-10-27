import {Item} from "../foods/food.interface";

/** Lo que se comió en una comida de un día (guarda sus propios ingredientes). */
export interface Entry {
    _id: string;
    date: string;
    time: string;
    /** key de la comida de la dieta, o `extra` para algo fuera del plan. */
    occ: string;
    dishId: string | null;
    items: Item[];
    note: string;
}

export type EntryPayload = Omit<Entry, '_id'>;

export type EventType = 'entreno' | 'peso' | 'suple' | 'digestion' | 'libre';

export interface DiaryEvent {
    _id: string;
    date: string;
    time: string;
    type: EventType;
    title: string;
    value: string;
    detail: string;
}

export type EventPayload = Omit<DiaryEvent, '_id'>;

export interface Day {
    date: string;
    note: string;
    habits: Record<string, boolean>;
    overrides: Record<string, string>;
}

export interface DayChanges {
    note?: string;
    habits?: Record<string, boolean>;
    overrides?: Record<string, string | null>;
}

export interface DiaryRange {
    entries: Entry[];
    events: DiaryEvent[];
    days: Day[];
}

export const EXTRA = 'extra';
