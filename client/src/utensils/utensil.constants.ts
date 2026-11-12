import {UtensilType} from "./utensil.interface";

export const UTENSIL_TYPES: { id: UtensilType, name: string }[] = [
    {id: 'olla', name: 'Olla'},
    {id: 'sarten', name: 'Sartén'},
    {id: 'fuente', name: 'Fuente'},
    {id: 'plato', name: 'Plato'},
    {id: 'bowl', name: 'Bowl'},
    {id: 'taza', name: 'Taza'},
    {id: 'vaso', name: 'Vaso'},
    {id: 'cuchara', name: 'Cuchara'},
    {id: 'tupper', name: 'Tupper'},
    {id: 'otro', name: 'Otro'},
];

export const typeOf = (id: string) => UTENSIL_TYPES.find(t => t.id === id) || UTENSIL_TYPES[UTENSIL_TYPES.length - 1];

/* Gramos con un decimal como mucho: "1.250 g", "12,5 g". */
export const grams = (n: number) => (Math.round((n || 0) * 10) / 10).toLocaleString('es-AR') + ' g';
