import {EventType} from "./diary.interface";
import {Intent} from "../shared/intent.utils";

interface EventConfig {
    label: string;
    intent: Intent;
    titleLabel?: string;
    titlePh?: string;
    valueLabel?: string;
    valuePh?: string;
    detailPh: string;
}

/* Qué pide el formulario según el tipo de evento. */
export const EV: Record<EventType, EventConfig> = {
    entreno: {label: 'Entrenamiento', intent: 'brand', titleLabel: 'Actividad', titlePh: 'Pesas, cardio…', valueLabel: 'Duración (min)', valuePh: '90', detailPh: 'Rutina, intensidad, energía…'},
    peso: {label: 'Peso', intent: 'info', valueLabel: 'Peso (kg)', valuePh: '64,2', detailPh: 'En ayunas, después del baño'},
    suple: {label: 'Suplemento', intent: 'success', titleLabel: 'Suplemento o medicación', titlePh: 'Creatina…', valueLabel: 'Dosis', valuePh: '5 g', detailPh: ''},
    digestion: {label: 'Digestión', intent: 'warning', titleLabel: 'Qué sentiste', titlePh: 'Hinchazón, gases, acidez…', valueLabel: 'Intensidad (1 a 5)', valuePh: '2', detailPh: '¿Después de qué comida? ¿Qué alimento sospechás?'},
    libre: {label: 'Otro', intent: 'neutral', titleLabel: 'Qué pasó', titlePh: 'Dormí mal, cumpleaños…', detailPh: 'Detalle opcional'},
};

export const EVENT_TYPE_OPTIONS = (Object.keys(EV) as EventType[]).map(k => ({value: k, label: EV[k].label}));

/* Los hábitos del plan para SIBO: intervalos entre comidas y comer despacio. */
export const HABITS = [
    {id: 'picoteo', label: 'Sin picotear entre comidas'},
    {id: 'cena', label: 'Cené 2–3 h antes de dormir'},
    {id: 'mastico', label: 'Comí despacio y masticando bien'},
];

/* Se usan cuando la dieta activa no tiene notas propias. */
export const DEFAULT_TIPS = [
    'Cuatro comidas separadas por 3–4 horas, sin picotear en el medio: ayuda a que el intestino haga su "barrido" entre comidas.',
    'Para dar sabor sin ajo ni cebolla: aceite infusionado con ajo, parte verde del verdeo, jengibre, pimentón o salsa de soja.',
    'Revisá etiquetas de fiambres, caldos y salsas: descartá los que digan cebolla, ajo, inulina, FOS o polialcoholes.',
    'Pesate 2–3 veces por semana en ayunas y mirá el promedio semanal, no el número de cada día.',
];
