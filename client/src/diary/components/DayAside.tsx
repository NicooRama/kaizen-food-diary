import {useEffect, useRef, useState} from "react";
import {Card, Checkbox, ProgressRing, Text, Textarea} from "@consus/react-ui";
import {Day} from "../diary.interface";
import {HABITS} from "../diary.constants";
import {useSaveDay} from "../diary.hooks";

export const HabitsCard = ({date, day}: { date: string, day?: Day }) => {
    const saveDay = useSaveDay();
    const habits = day?.habits || {};
    const done = HABITS.filter(h => habits[h.id]).length;
    return (
        <Card padding={'md'} elevation={1} radius={'lg'}>
            <div className={'flex flex-col gap-[var(--consus-space-4)]'}>
                <div className={'flex items-center justify-between gap-[var(--consus-space-3)]'}>
                    <div className={'flex flex-col gap-[2px]'}>
                        <Text size={'md'} weight={'semiBold'}>Hábitos SIBO</Text>
                        <Text size={'xs'} color={'subtle'}>{done} de {HABITS.length} cumplidos</Text>
                    </div>
                    <ProgressRing value={Math.round(done / HABITS.length * 100)} size={'sm'} intent={'success'} hideValue label={'Hábitos cumplidos'}/>
                </div>
                <div className={'flex flex-col gap-[var(--consus-space-3)]'}>
                    {HABITS.map(h => (
                        <Checkbox key={h.id} checked={!!habits[h.id]}
                                  onChange={checked => saveDay.mutate({date, changes: {habits: {[h.id]: checked}}})}>
                            {h.label}
                        </Checkbox>
                    ))}
                </div>
            </div>
        </Card>
    );
};

const AUTOSAVE_MS = 700;

/**
 * Observaciones del día, con autoguardado.
 *
 * El texto vive en estado local mientras se escribe y se manda un rato después
 * de la última tecla: si cada tecla fuera directo al cache, la respuesta del
 * server de una tecla vieja podría pisar lo que se acaba de escribir.
 */
export const DayNoteCard = ({date, day}: { date: string, day?: Day }) => {
    const saveDay = useSaveDay();
    const [note, setNote] = useState(day?.note || '');
    const [saved, setSaved] = useState(true);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    /* Al cambiar de día se carga la nota del día nuevo. */
    useEffect(() => {
        setNote(day?.note || '');
        setSaved(true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [date]);

    useEffect(() => () => clearTimeout(timer.current), []);

    const onChange = (value: string) => {
        setNote(value);
        setSaved(false);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
            saveDay.mutate({date, changes: {note: value}}, {onSuccess: () => setSaved(true)});
        }, AUTOSAVE_MS);
    };

    return (
        <Card padding={'md'} elevation={1} radius={'lg'}>
            <div className={'flex flex-col gap-[var(--consus-space-3)]'}>
                <Text size={'md'} weight={'semiBold'}>Observaciones del día</Text>
                <Textarea label={'Observaciones del día'} hideLabel value={note} onChange={onChange} rows={4}
                          placeholder={'Digestión, energía, sueño, hambre…'}/>
                <Text size={'xxs'} color={'subtle'}>{saved ? 'Se guarda automáticamente.' : 'Guardando…'}</Text>
            </div>
        </Card>
    );
};

export const TipCard = ({tip}: { tip: string }) => (
    <div className={'flex flex-col gap-[var(--consus-space-1)] rounded-[var(--consus-radius-lg)] bg-info-soft px-[var(--consus-space-5)] py-[var(--consus-space-4)]'}>
        <Text size={'xs'} weight={'bold'} intent={'info'} uppercase>Tip del plan</Text>
        <Text size={'sm'}>{tip}</Text>
    </div>
);
