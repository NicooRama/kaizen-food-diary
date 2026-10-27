import {useCallback} from "react";
import {useLocation, useNavigate, useSearchParams} from "react-router-dom";
import {isIsoDate, todayIso} from "../shared/date.utils";

/**
 * El día que se está mirando en Hoy. Vive en la URL (`/hoy?fecha=2026-10-20`):
 * así el calendario de Progreso puede abrir un día, el botón de atrás vuelve al
 * anterior y el pie del menú sabe en qué día registrar.
 */
export const useDiaryDate = (): [string, (date: string) => void] => {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const fecha = params.get('fecha');
    const date = isIsoDate(fecha) ? fecha : todayIso();
    const setDate = useCallback((next: string) => {
        navigate(next === todayIso() ? '/hoy' : `/hoy?fecha=${next}`, {replace: true});
    }, [navigate]);
    return [date, setDate];
};

/* Fuera de Hoy, lo que se registra desde el menú va a la fecha de hoy. */
export const useCurrentDiaryDate = () => {
    const {pathname} = useLocation();
    const [date] = useDiaryDate();
    return pathname.startsWith('/hoy') ? date : todayIso();
};
