import {keepPreviousData, useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {DiaryService} from "./diary.service";
import {Day, DayChanges, DiaryEvent, DiaryRange} from "./diary.interface";
import {NotifierService} from "../shared/notifier.service";
import {useLoggedIn} from "../authentication/authentication.hooks";

export const diaryKey = 'diary';
export const weightsKey = ['weights'];

const EMPTY_RANGE: DiaryRange = {entries: [], events: [], days: []};
const EMPTY_WEIGHTS: DiaryEvent[] = [];

/**
 * Comidas, eventos y días entre dos fechas.
 *
 * `keepPreviousData`: al pasar de un día al siguiente se sigue viendo el
 * anterior hasta que llega el nuevo, en vez de parpadear a vacío.
 */
export const useDiaryRange = (from: string, to: string): [DiaryRange, boolean] => {
    const isLoggedIn = useLoggedIn();
    const {data, isPending} = useQuery({
        queryKey: [diaryKey, from, to],
        queryFn: () => DiaryService.range(from, to),
        enabled: isLoggedIn,
        placeholderData: keepPreviousData,
    });
    return [data || EMPTY_RANGE, isPending];
};

export const useWeights = (): [DiaryEvent[], boolean] => {
    const isLoggedIn = useLoggedIn();
    const {data, isPending} = useQuery({queryKey: weightsKey, queryFn: DiaryService.weights, enabled: isLoggedIn});
    return [data || EMPTY_WEIGHTS, isPending];
};

const useInvalidateDiary = () => {
    const queryClient = useQueryClient();
    return () => queryClient.invalidateQueries({queryKey: [diaryKey]});
};

export const useSaveEntry = () => {
    const invalidate = useInvalidateDiary();
    return useMutation({
        mutationFn: DiaryService.saveEntry,
        onSuccess: async () => {
            await invalidate();
            NotifierService.showSuccess('Comida registrada');
        },
        onError: () => NotifierService.showError('No se pudo guardar el registro'),
    });
};

export const useRemoveEntry = () => {
    const invalidate = useInvalidateDiary();
    return useMutation({
        mutationFn: DiaryService.removeEntry,
        onSuccess: () => invalidate(),
        onError: () => NotifierService.showError('No se pudo eliminar el registro'),
    });
};

/* Un peso cambia la curva de Progreso además del día. */
export const useSaveEvent = () => {
    const queryClient = useQueryClient();
    const invalidate = useInvalidateDiary();
    return useMutation({
        mutationFn: DiaryService.saveEvent,
        onSuccess: async () => {
            await Promise.all([invalidate(), queryClient.invalidateQueries({queryKey: weightsKey})]);
            NotifierService.showSuccess('Evento guardado');
        },
        onError: () => NotifierService.showError('No se pudo guardar el evento'),
    });
};

export const useRemoveEvent = () => {
    const queryClient = useQueryClient();
    const invalidate = useInvalidateDiary();
    return useMutation({
        mutationFn: DiaryService.removeEvent,
        onSuccess: () => Promise.all([invalidate(), queryClient.invalidateQueries({queryKey: weightsKey})]),
        onError: () => NotifierService.showError('No se pudo eliminar el evento'),
    });
};

const applyChanges = (day: Day | undefined, date: string, changes: DayChanges): Day => {
    const overrides = {...(day?.overrides || {})};
    Object.entries(changes.overrides || {}).forEach(([k, v]) => {
        if (v === null) delete overrides[k];
        else overrides[k] = v;
    });
    return {
        date,
        note: changes.note ?? day?.note ?? '',
        habits: {...(day?.habits || {}), ...(changes.habits || {})},
        overrides,
    };
};

/**
 * Guarda nota, hábitos o cambio de opción de un día.
 *
 * Optimista: el tilde de un hábito o la opción elegida se ven al toque en todos
 * los rangos cargados que incluyen ese día (Hoy y el calendario de Progreso), y
 * se deshace si el server rechaza el cambio.
 */
export const useSaveDay = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: DiaryService.saveDay,
        onMutate: async ({date, changes}) => {
            await queryClient.cancelQueries({queryKey: [diaryKey]});
            const previous = queryClient.getQueriesData<DiaryRange>({queryKey: [diaryKey]});
            previous.forEach(([key, range]) => {
                const [, from, to] = key as [string, string, string];
                if (!range || date < from || date > to) return;
                const current = range.days.find(d => d.date === date);
                const next = applyChanges(current, date, changes);
                queryClient.setQueryData<DiaryRange>(key, {
                    ...range,
                    days: current ? range.days.map(d => d.date === date ? next : d) : [...range.days, next],
                });
            });
            return {previous};
        },
        onError: (_, __, context) => {
            context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
            NotifierService.showError('No se pudo guardar el día');
        },
    });
};
