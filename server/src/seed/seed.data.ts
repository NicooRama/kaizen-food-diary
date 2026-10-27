import {Fodmap, FoodUnit} from "../foods/food.interface";
import {DishCategory} from "../shared/meal.constants";
import {TrainingType} from "../diets/diet.interface";

/**
 * El plan "Volumen low FODMAP": ingredientes, platos y dos dietas listas para
 * usar. Es lo que se carga con "Cargar plan de ejemplo" en una cuenta vacía.
 *
 * Las claves (`huevo`, `D1`) solo sirven para armar las relaciones acá: al
 * guardar, cada ingrediente y plato recibe su `_id` de Mongo.
 */

interface SeedFood {
    key: string;
    name: string;
    unit: FoodUnit;
    kcal: number;
    p: number;
    c: number;
    g: number;
    fodmap?: Fodmap;
    unitWeight?: number;
}

const F = (key: string, name: string, unit: FoodUnit, kcal: number, p: number, c: number, g: number,
           fodmap: Fodmap = 'ok', unitWeight?: number): SeedFood => ({key, name, unit, kcal, p, c, g, fodmap, unitWeight});

export const SEED_FOODS: SeedFood[] = [
    F('huevo', 'Huevo', 'u', 72, 6.3, 0.4, 4.8, 'ok', 50),
    F('clara', 'Clara de huevo', 'u', 17, 3.6, 0.2, 0.1, 'ok', 33),
    F('aceite', 'Aceite de oliva', 'ml', 884, 0, 0, 100),
    F('aceiteajo', 'Aceite infusionado con ajo', 'ml', 884, 0, 0, 100),
    F('pan', 'Pan de masa madre de espelta', 'g', 260, 9, 50, 2),
    F('palta', 'Palta', 'g', 160, 2, 9, 15, 'limitar'),
    F('banana', 'Banana firme', 'u', 105, 1.3, 27, 0.4, 'ok', 120),
    F('griego', 'Yogur griego deslactosado', 'g', 97, 9, 4, 5),
    F('quinoacopos', 'Copos de quinoa', 'g', 370, 14, 64, 6),
    F('frutillas', 'Frutillas', 'g', 32, 0.7, 7.7, 0.3),
    F('nueces', 'Nueces', 'g', 654, 15, 14, 65),
    F('mani', 'Mantequilla de maní', 'g', 588, 25, 20, 50),
    F('harinaarroz', 'Harina de arroz', 'g', 366, 6, 80, 1.4),
    F('whey', 'Whey isolado (scoop)', 'u', 110, 25, 1, 0.5, 'ok', 30),
    F('arce', 'Jarabe de arce', 'g', 260, 0, 67, 0),
    F('jamon', 'Jamón cocido natural', 'g', 110, 18, 2, 3.5),
    F('pategras', 'Pategrás', 'g', 380, 27, 0, 30),
    F('kiwi', 'Kiwi', 'u', 42, 0.8, 10, 0.4, 'ok', 75),
    F('pollo', 'Pechuga de pollo', 'g', 120, 23, 0, 2.6),
    F('arroz', 'Arroz blanco cocido', 'g', 130, 2.7, 28, 0.3),
    F('zucchini', 'Zucchini', 'g', 17, 1.2, 3.1, 0.3),
    F('zanahoria', 'Zanahoria', 'g', 41, 0.9, 10, 0.2),
    F('lomo', 'Lomo / bife angosto', 'g', 150, 21, 0, 7),
    F('papa', 'Papa', 'g', 87, 1.9, 20, 0.1),
    F('ensalada', 'Lechuga, tomate y pepino', 'g', 17, 1, 3.5, 0.2),
    F('fideos', 'Fideos de arroz (secos)', 'g', 360, 6, 80, 1),
    F('picada', 'Carne picada magra', 'g', 170, 20, 0, 10),
    F('salsa', 'Salsa de tomate casera', 'g', 30, 1.3, 6, 0.2),
    F('parmesano', 'Parmesano', 'g', 431, 38, 4, 29),
    F('salmon', 'Salmón', 'g', 208, 20, 0, 13),
    F('quinoa', 'Quinoa cocida', 'g', 120, 4.4, 21, 1.9),
    F('batata', 'Batata', 'g', 86, 1.6, 20, 0.1, 'limitar'),
    F('chauchas', 'Chauchas', 'g', 31, 1.8, 7, 0.2),
    F('soja', 'Salsa de soja', 'ml', 53, 8, 5, 0),
    F('morron', 'Morrón rojo', 'g', 31, 1, 6, 0.3),
    F('sesamo', 'Sésamo', 'g', 573, 18, 23, 50),
    F('leche', 'Leche deslactosada', 'ml', 45, 3.3, 4.8, 1.5),
    F('atun', 'Atún al natural (lata)', 'u', 130, 29, 0, 1, 'ok', 120),
    F('mayonesa', 'Mayonesa sin ajo ni cebolla', 'g', 680, 1, 1, 75),
    F('yogur', 'Yogur deslactosado', 'g', 60, 3.5, 4.7, 3.2),
    F('macadamia', 'Nueces de macadamia', 'g', 718, 8, 14, 76),
    F('crudo', 'Jamón crudo', 'g', 250, 26, 0, 16),
    F('naranja', 'Naranja', 'u', 62, 1.2, 15, 0.2, 'ok', 150),
    F('manteca', 'Manteca', 'g', 717, 0.9, 0.1, 81),
    F('carre', 'Carré de cerdo', 'g', 160, 21, 0, 8),
    F('merluza', 'Merluza', 'g', 82, 17, 0, 1.3),
    F('cebolla', 'Cebolla', 'g', 40, 1.1, 9, 0.1, 'evitar'),
    F('ajo', 'Ajo', 'g', 149, 6.4, 33, 0.5, 'evitar'),
    F('manzana', 'Manzana', 'u', 95, 0.5, 25, 0.3, 'evitar', 180),
    F('avena', 'Avena', 'g', 389, 17, 66, 7, 'evitar'),
    F('lecheentera', 'Leche común', 'ml', 61, 3.2, 4.8, 3.3, 'evitar'),
    F('almendras', 'Almendras', 'g', 579, 21, 22, 50, 'limitar'),
];

interface SeedDish {
    code: string;
    occ: DishCategory;
    name: string;
    items: [string, number][];
}

const D = (code: string, occ: DishCategory, name: string, items: [string, number][]): SeedDish => ({code, occ, name, items});

export const SEED_DISHES: SeedDish[] = [
    D('D1', 'des', 'Huevos y tostadas', [['huevo', 3], ['clara', 2], ['aceite', 5], ['pan', 80], ['palta', 30], ['banana', 1]]),
    D('D2', 'des', 'Bowl de yogur', [['griego', 250], ['quinoacopos', 40], ['frutillas', 150], ['nueces', 20], ['mani', 16]]),
    D('D3', 'des', 'Panqueques de banana', [['huevo', 2], ['banana', 1], ['harinaarroz', 50], ['whey', 1], ['mani', 16], ['frutillas', 100], ['arce', 20]]),
    D('D4', 'des', 'Tostado completo', [['pan', 80], ['jamon', 80], ['pategras', 40], ['huevo', 2], ['kiwi', 1]]),
    D('A1', 'alm', 'Pollo con arroz', [['pollo', 180], ['arroz', 300], ['zucchini', 75], ['zanahoria', 75], ['aceiteajo', 10]]),
    D('A2', 'alm', 'Bife con papas', [['lomo', 200], ['papa', 350], ['ensalada', 150], ['aceite', 10]]),
    D('A3', 'alm', 'Fideos con carne', [['fideos', 100], ['picada', 150], ['salsa', 150], ['parmesano', 20]]),
    D('A4', 'alm', 'Salmón con quinoa', [['salmon', 200], ['quinoa', 180], ['batata', 75], ['chauchas', 100], ['aceite', 5]]),
    D('A5', 'alm', 'Bowl teriyaki', [['pollo', 180], ['soja', 15], ['arce', 20], ['arroz', 300], ['morron', 75], ['zanahoria', 75], ['sesamo', 5]]),
    D('M1', 'mer', 'Batido', [['leche', 300], ['whey', 1], ['banana', 1], ['mani', 30]]),
    D('M2', 'mer', 'Sándwich de atún', [['pan', 80], ['atun', 1], ['huevo', 2], ['ensalada', 80], ['mayonesa', 15]]),
    D('M3', 'mer', 'Tostadas con maní y yogur', [['pan', 80], ['mani', 32], ['yogur', 170], ['whey', 0.5], ['macadamia', 20]]),
    D('M4', 'mer', 'Sándwich de crudo', [['pan', 80], ['crudo', 60], ['parmesano', 30], ['palta', 30], ['naranja', 1]]),
    D('C1', 'cen', 'Pollo con puré', [['pollo', 200], ['papa', 300], ['leche', 50], ['manteca', 10], ['zanahoria', 100]]),
    D('C2', 'cen', 'Cerdo con arroz', [['carre', 200], ['arroz', 250], ['zucchini', 150], ['aceite', 10]]),
    D('C3', 'cen', 'Omelette', [['huevo', 3], ['clara', 2], ['morron', 50], ['pategras', 30], ['pan', 80], ['ensalada', 150], ['aceite', 10]]),
    D('C4', 'cen', 'Pescado con papas', [['merluza', 250], ['papa', 300], ['aceite', 15], ['ensalada', 150]]),
    D('C5', 'cen', 'Hamburguesa casera', [['picada', 180], ['pan', 80], ['pategras', 30], ['ensalada', 60], ['papa', 200]]),
];

export const SEED_MEALS = [
    {key: 'des', name: 'Desayuno', time: '10:00', target: 650, intent: 'warning'},
    {key: 'alm', name: 'Almuerzo', time: '14:00', target: 800, intent: 'brand'},
    {key: 'mer', name: 'Merienda', time: '17:30', target: 550, intent: 'info'},
    {key: 'cen', name: 'Cena', time: '21:30', target: 700, intent: 'success'},
];

interface SeedDiet {
    key: string;
    name: string;
    objective: string;
    goals: { kcal: number, p: number, c: number, g: number };
    options: Record<string, string[]>;
    training: Record<string, TrainingType>;
    notes: string;
}

export const SEED_DIETS: SeedDiet[] = [
    {
        key: 'vol',
        name: 'Volumen low FODMAP',
        objective: 'Pasar de 63,4 a 70 kg ganando músculo, a 0,25–0,5 kg por semana.',
        goals: {kcal: 2700, p: 130, c: 375, g: 75},
        options: {des: ['D1', 'D2', 'D3', 'D4'], alm: ['A1', 'A2', 'A3', 'A4', 'A5'], mer: ['M1', 'M2', 'M3', 'M4'], cen: ['C1', 'C2', 'C3', 'C4', 'C5']},
        training: {'1': 'pesas', '3': 'pesas', '4': 'cardio', '5': 'pesas'},
        notes: [
            'Todo bajo en FODMAP, sin lactosa y sin espinaca, avena, choclo ni palmitos.',
            'Cuatro comidas separadas por 3–4 horas, sin picotear en el medio.',
            'Cenar al menos 2–3 h antes de dormir. Masticar bien.',
            'Sabor sin ajo ni cebolla: aceite infusionado con ajo, verdeo (parte verde), jengibre, pimentón, salsa de soja.',
            'Si un día te cuesta terminar un plato, compensá en la merienda con el batido M1 o sumá una cucharada de aceite de oliva.',
            'Revisá etiquetas de fiambres, caldos y salsas: descartá los que digan cebolla, ajo, inulina, FOS o polialcoholes.',
        ].join('\n'),
    },
    {
        key: 'mant',
        name: 'Mantenimiento simple',
        objective: 'Sostener el peso con menos variedad y menos tiempo de cocina.',
        goals: {kcal: 2350, p: 120, c: 300, g: 70},
        options: {des: ['D2', 'D4'], alm: ['A1', 'A2'], mer: ['M1', 'M4'], cen: ['C3', 'C4']},
        training: {'1': 'pesas', '3': 'pesas', '5': 'pesas'},
        notes: 'Mismas reglas low FODMAP, porciones algo más chicas.',
    },
];

export const SEED_PROFILE = {startWeight: 63.4, targetWeight: 70};
