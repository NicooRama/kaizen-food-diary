/**
 * Fechas como texto local "YYYY-MM-DD", igual que en el server.
 *
 * Nunca se pasa por UTC: `new Date("2026-10-24")` es la medianoche UTC, que en
 * Argentina todavía es el 23. Por eso se parsea a mano con el constructor local.
 */
const pad = (n: number) => String(n).padStart(2, '0');

export const iso = (d: Date) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const parse = (s: string) => {
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d);
};
export const addDays = (s: string, n: number) => {
    const d = parse(s);
    d.setDate(d.getDate() + n);
    return iso(d);
};
export const todayIso = () => iso(new Date());
export const nowTime = () => {
    const d = new Date();
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
};
export const isIsoDate = (s: string | null | undefined): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);

/* La semana arranca el lunes. */
export const mondayOf = (d: string) => addDays(d, -((parse(d).getDay() + 6) % 7));

export const DOW = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
export const DOWS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
export const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
