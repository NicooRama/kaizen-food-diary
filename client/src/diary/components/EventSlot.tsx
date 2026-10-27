import {Badge, Text} from "@consus/react-ui";
import {DiaryEvent} from "../diary.interface";
import {EV} from "../diary.constants";
import {tint} from "../../shared/intent.utils";

/* Cómo se resume cada tipo en una línea: "64,2 kg", "Pesas · 90 min". */
export const eventTitle = (e: DiaryEvent) => {
    switch (e.type) {
        case 'peso':
            return e.value + ' kg';
        case 'entreno':
            return e.title + (e.value ? ' · ' + e.value + ' min' : '');
        case 'suple':
            return e.title + (e.value ? ' · ' + e.value : '');
        case 'digestion':
            return e.title + (e.value ? ' · intensidad ' + e.value + '/5' : '');
        default:
            return e.title;
    }
};

interface Props {
    typeLabel: string;
    intent: string;
    title: string;
    detail?: string;
    background?: string;
    onClick: () => void;
}

export const EventSlot = ({typeLabel, intent, title, detail, background, onClick}: Props) => (
    <button type={'button'} onClick={onClick}
            className={'mt-[var(--consus-space-2)] flex cursor-pointer flex-wrap items-center gap-[var(--consus-space-3)] rounded-[var(--consus-radius-lg)] px-[var(--consus-space-4)] py-[var(--consus-space-3)] text-left hover:shadow-1'}
            style={{background: background || tint(intent).bg}}>
        <Badge intent={intent as any} variant={'solid'} size={'sm'}>{typeLabel}</Badge>
        <Text size={'sm'} weight={'semiBold'}>{title}</Text>
        {detail && <Text size={'xs'} color={'muted'}>{detail}</Text>}
    </button>
);

export const eventIntent = (e: DiaryEvent) => (EV[e.type] || EV.libre).intent;
