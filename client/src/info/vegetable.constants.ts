import {StoragePlace, Vegetable} from "./vegetable.interface";

export const STORAGE_PLACES: { value: StoragePlace, label: string }[] = [
    {value: 'heladera', label: 'Heladera'},
    {value: 'alacena', label: 'Temperatura ambiente'},
];

export type DurationFilter = 'all' | 'week' | 'month' | 'long';

export const DURATION_OPTIONS: { value: DurationFilter, label: string }[] = [
    {value: 'all', label: 'Todas'},
    {value: 'week', label: 'Hasta 1 semana'},
    {value: 'month', label: '1–4 semanas'},
    {value: 'long', label: 'Más de 1 mes'},
];

export const matchesDuration = (v: Vegetable, filter: DurationFilter) =>
    filter === 'all'
    || (filter === 'week' && v.maxDays <= 7)
    || (filter === 'month' && v.maxDays > 7 && v.maxDays <= 30)
    || (filter === 'long' && v.maxDays > 30);
