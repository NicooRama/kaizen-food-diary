import {createContext, PropsWithChildren, useCallback, useContext, useMemo, useState} from "react";
import {DiaryEvent, Entry, EventPayload, EventType} from "./diary.interface";
import {MealModal} from "./components/MealModal";
import {EventModal} from "./components/EventModal";

export interface MealRequest {
    date: string;
    /** La comida a registrar. Sin ella se elige la primera que falte ese día. */
    occ?: string;
    entry?: Entry;
}

export interface EventRequest {
    date: string;
    event?: DiaryEvent;
    type?: EventType;
    /** Valores sugeridos: el entrenamiento planeado del día ya trae título y duración. */
    preset?: Partial<EventPayload>;
}

interface DiaryModalsValue {
    openMeal: (request: MealRequest) => void;
    openEvent: (request: EventRequest) => void;
}

const DiaryModalsContext = createContext<DiaryModalsValue>({openMeal: () => undefined, openEvent: () => undefined});

/**
 * Los dos formularios de registro viven arriba de todo y no en una pantalla:
 * "Registrar comida" se abre desde el timeline de Hoy y también desde el pie del
 * menú, estés donde estés.
 */
export const DiaryModalsProvider = ({children}: PropsWithChildren) => {
    const [meal, setMeal] = useState<MealRequest | null>(null);
    const [event, setEvent] = useState<EventRequest | null>(null);

    const openMeal = useCallback((request: MealRequest) => setMeal(request), []);
    const openEvent = useCallback((request: EventRequest) => setEvent(request), []);
    const value = useMemo(() => ({openMeal, openEvent}), [openMeal, openEvent]);

    return (
        <DiaryModalsContext.Provider value={value}>
            {children}
            {/* `key`: cada apertura arranca un formulario nuevo con su propio estado. */}
            {meal && <MealModal key={JSON.stringify(meal)} request={meal} onClose={() => setMeal(null)}/>}
            {event && <EventModal key={JSON.stringify(event)} request={event} onClose={() => setEvent(null)}/>}
        </DiaryModalsContext.Provider>
    );
};

export const useDiaryModals = () => useContext(DiaryModalsContext);
