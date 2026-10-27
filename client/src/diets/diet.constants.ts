import {Intent} from "../shared/intent.utils";
import {TrainingType} from "./diet.interface";

export const TRAIN: Record<TrainingType, { short: string, hero: string, intent: Intent, time: string, title: string, minutes: string }> = {
    pesas: {short: 'Pesas', hero: 'Día de pesas', intent: 'brand', time: '12:00', title: 'Pesas', minutes: '90'},
    cardio: {short: 'Cardio', hero: 'Cardio', intent: 'info', time: '18:30', title: 'Cardio', minutes: '40'},
    descanso: {short: 'Descanso', hero: 'Día de descanso', intent: 'neutral', time: '', title: '', minutes: ''},
};

export const TRAINING_ORDER: TrainingType[] = ['descanso', 'pesas', 'cardio'];

/* Colores para las comidas que se agregan a una dieta, en rotación. */
export const PAL: Intent[] = ['warning', 'brand', 'info', 'success', 'danger', 'neutral'];
