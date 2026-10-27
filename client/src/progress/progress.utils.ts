import {DiaryEvent} from "../diary/diary.interface";
import {addDays} from "../shared/date.utils";
import {num} from "../shared/format.utils";
import {Intent} from "../shared/intent.utils";

/* Promedio de las pesadas de la semana que arranca en `monday`; `null` si no hubo. */
export const weekAverage = (weights: DiaryEvent[], monday: string): number | null => {
    const xs = weights.filter(e => e.date >= monday && e.date <= addDays(monday, 6)).map(e => num(e.value)).filter(Boolean);
    return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
};

export interface Recommendation {
    title: string;
    intent: Intent;
    text: string;
}

/**
 * Qué hacer según cuánto se movió el promedio en dos semanas, con el rango meta
 * de 0,25 a 0,5 kg por semana del plan. Para quien baja de peso el signo se
 * invierte: lo que importa es avanzar hacia el objetivo.
 */
export const recommend = (ratePerWeek: number, gaining: boolean): Recommendation => {
    const rate = gaining ? ratePerWeek : -ratePerWeek;
    if (rate < 0.1) {
        return gaining
            ? {title: 'Sumá ~200 kcal', intent: 'warning', text: 'El promedio casi no subió en 2 semanas. Por ejemplo: 1 cda de aceite de oliva y 50 g más de arroz, o un batido más grande.'}
            : {title: 'Restá ~200 kcal', intent: 'warning', text: 'El promedio casi no bajó en 2 semanas. Empezá recortando grasas añadidas o una colación.'};
    }
    if (rate > 0.5) {
        return gaining
            ? {title: 'Restá ~150 kcal', intent: 'warning', text: 'Subís más de 0,5 kg por semana. Empezá recortando grasas añadidas.'}
            : {title: 'Sumá ~150 kcal', intent: 'warning', text: 'Bajás más de 0,5 kg por semana: es mucho, sumá un poco para no perder músculo.'};
    }
    return {title: 'Mantené el plan', intent: 'success', text: `${gaining ? 'Subís' : 'Bajás'} dentro del rango ideal de 0,25 a 0,5 kg por semana. Seguí así.`};
};
