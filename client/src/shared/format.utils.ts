/* Números como se leen en Argentina: "2.700 kcal", "64,2 kg". */
export const fmt = (n: number) => Math.round(n || 0).toLocaleString('es-AR');
export const kg = (n: number) => n.toFixed(1).replace('.', ',');
/* Acepta lo que escribe una persona: "64,2", "64.2", "". */
export const num = (v: unknown) => Number(String(v ?? '').replace(',', '.')) || 0;
export const decimal = (n: number) => String(Math.round((n || 0) * 100) / 100).replace('.', ',');
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const uid = () => Math.random().toString(36).slice(2, 9);

/* Para buscar sin que importen acentos ni mayúsculas: "jamon" encuentra "Jamón". */
export const norm = (s: string) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
