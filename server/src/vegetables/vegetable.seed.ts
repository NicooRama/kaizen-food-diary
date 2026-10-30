import {Result} from "@consus/node-core";
import {logger} from "../core/logger";
import {Vegetable} from "./vegetable.interface";
import {VegetableModel} from "./vegetable.model";

/**
 * Las verduras del plan de ejemplo, con las que arranca la colección. Se cargan
 * una sola vez, cuando está vacía: después la fuente de verdad es la base, y lo
 * que se edite ahí no se pisa al reiniciar.
 */
export const INITIAL_VEGETABLES: Vegetable[] = [
    {
        name: 'Papa', avg: 170, large: 280, small: 100, places: ['alacena'], maxDays: 14,
        method: 'Lugar seco, oscuro y ventilado, fuera de la heladera. Lejos de la cebolla.',
        maxTime: '1–2 semanas',
    },
    {
        name: 'Batata', avg: 250, large: 400, small: 150, places: ['alacena'], maxDays: 14,
        method: 'Lugar seco, oscuro y ventilado, fuera de la heladera.',
        maxTime: '1–2 semanas',
    },
    {
        name: 'Zanahoria', avg: 80, large: 120, small: 50, places: ['heladera'], maxDays: 28,
        method: 'Heladera, en el cajón de verduras, sin las hojas y en bolsa.',
        maxTime: '3–4 semanas',
    },
    {
        name: 'Zucchini', avg: 200, large: 300, small: 120, places: ['heladera'], maxDays: 7,
        method: 'Heladera, en el cajón de verduras, sin lavar.',
        maxTime: '5–7 días',
    },
    {
        name: 'Morrón rojo', avg: 180, large: 250, small: 120, places: ['heladera'], maxDays: 14,
        method: 'Heladera, en el cajón de verduras, entero y sin lavar.',
        maxTime: '1–2 semanas',
    },
    {
        name: 'Tomate (redondo)', avg: 150, large: 220, small: 90, places: ['alacena', 'heladera'], maxDays: 7,
        method: 'A temperatura ambiente hasta que madure. Ya maduro, en la heladera.',
        maxTime: '3–5 días a temperatura ambiente, hasta 1 semana en la heladera',
    },
    {
        name: 'Pepino', avg: 250, large: 350, small: 150, places: ['heladera'], maxDays: 7,
        method: 'Heladera, en el cajón de verduras, envuelto en papel o en bolsa.',
        maxTime: '1 semana',
    },
    {
        name: 'Lechuga (planta entera)', avg: 350, large: 500, small: 250, places: ['heladera'], maxDays: 7,
        method: 'Heladera, lavada y bien seca, en un recipiente con papel absorbente.',
        maxTime: '5–7 días (3–5 días con las hojas sueltas)',
    },
    {
        name: 'Chauchas (por vaina)', avg: 6, large: 8, small: 4, places: ['heladera'], maxDays: 7,
        method: 'Heladera, en bolsa y sin lavar. También se pueden blanquear y freezar.',
        maxTime: '5–7 días en la heladera, 8–12 meses freezadas',
    },
    {
        name: 'Cebolla', avg: 150, large: 250, small: 80, places: ['alacena'], maxDays: 60,
        method: 'Lugar fresco, seco y ventilado, lejos de las papas. Una vez cortada, en la heladera y tapada.',
        maxTime: '1–2 meses entera, 7–10 días cortada',
    },
    {
        name: 'Ajo (por diente)', avg: 4, large: 6, small: 2, places: ['alacena'], maxDays: 180,
        method: 'Cabeza entera en un lugar seco y ventilado, fuera de la heladera.',
        maxTime: '3–6 meses con la cabeza entera, ~10 días con los dientes sueltos',
    },
    {
        name: 'Frutillas (por unidad)', avg: 12, large: 20, small: 7, places: ['heladera'], maxDays: 3,
        method: 'Heladera, sin lavar y con el cabito, en un recipiente con papel absorbente. Lavarlas recién antes de comerlas.',
        maxTime: '2–3 días',
    },
    {
        name: 'Arándanos (por unidad)', avg: 2, large: 3, small: 1, places: ['heladera'], maxDays: 10,
        method: 'Heladera, sin lavar, en su envase o en un recipiente ventilado. Descartar los blandos para que no arruinen al resto.',
        maxTime: '1–2 semanas',
    },
    {
        name: 'Naranja', avg: 180, large: 250, small: 130, places: ['alacena', 'heladera'], maxDays: 28,
        method: 'A temperatura ambiente si se come en pocos días. Para que dure más, en la heladera, suelta y sin bolsa cerrada.',
        maxTime: '1 semana a temperatura ambiente, 3–4 semanas en la heladera',
    },
    {
        name: 'Kiwi', avg: 75, large: 100, small: 55, places: ['alacena', 'heladera'], maxDays: 14,
        method: 'A temperatura ambiente hasta que ceda un poco al apretarlo. Ya maduro, en la heladera, lejos de las manzanas.',
        maxTime: '3–5 días maduro a temperatura ambiente, 1–2 semanas en la heladera',
    },
];

export const seedVegetables = async () => {
    if (await VegetableModel.estimatedDocumentCount() > 0) return 0;
    await VegetableModel.insertMany(INITIAL_VEGETABLES);
    logger.info('Verduras iniciales cargadas', {action: 'SEED_VEGETABLES', result: Result.SUCCESS, params: {count: INITIAL_VEGETABLES.length}});
    return INITIAL_VEGETABLES.length;
};
