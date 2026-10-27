import {ReactNode, useMemo} from "react";
import {Badge, Button, Loader, Text} from "@consus/react-ui";
import {useDiaryDate} from "./diaryDate.hooks";
import {useDiaryContext} from "./diaryContext.hooks";
import {useDiaryRange, useSaveDay} from "./diary.hooks";
import {DiaryContext, dayInfo, historyRange, isExtra, mealStatus, plannedDishId, trainingOf} from "./diary.logic";
import {DiaryRange, EXTRA} from "./diary.interface";
import {DEFAULT_TIPS, EV} from "./diary.constants";
import {useDiaryModals} from "./DiaryModals";
import {DayHero} from "./components/DayHero";
import {MealSlotCard} from "./components/MealSlotCard";
import {TimelineRow} from "./components/TimelineRow";
import {EventSlot, eventIntent, eventTitle} from "./components/EventSlot";
import {DayNoteCard, HabitsCard, TipCard} from "./components/DayAside";
import {Onboarding} from "./components/Onboarding";
import {TRAIN} from "../diets/diet.constants";
import {addDays, DOW, MES, parse, todayIso} from "../shared/date.utils";
import {calc, ingredientsLine} from "../foods/food.utils";
import {fmt} from "../shared/format.utils";
import {Intent, tint} from "../shared/intent.utils";

export const TodayPage = () => {
    const [ctx, ctxLoading] = useDiaryContext();
    const [date] = useDiaryDate();
    const [from, to] = historyRange(date);
    const [range, rangeLoading] = useDiaryRange(from, to);

    if (ctxLoading || (ctx && rangeLoading)) {
        return <div className={'flex h-[60vh] items-center justify-center'}><Loader/></div>;
    }
    if (!ctx) return <Onboarding/>;
    return <DayView ctx={ctx} range={range}/>;
};

interface Slot {
    sortKey: string;
    time: string;
    dot: string;
    node: ReactNode;
}

const DayView = ({ctx, range}: { ctx: DiaryContext, range: DiaryRange }) => {
    const [date, setDate] = useDiaryDate();
    const {openMeal, openEvent} = useDiaryModals();
    const saveDay = useSaveDay();
    const {diet, food} = ctx;
    const today = todayIso();

    const info = useMemo(() => dayInfo(date, range.entries, range.events, today, ctx), [date, range, today, ctx]);
    const day = range.days.find(d => d.date === date);
    const trainKey = trainingOf(diet, date);
    const train = TRAIN[trainKey];
    const d0 = parse(date);

    /* La creatina se marca solo si se viene tomando: a quien no la toma, un
       "Creatina pendiente" todos los días no le sirve. */
    const takesCreatine = range.events.some(e => e.type === 'suple' && /creatina/i.test(e.title));
    const tookCreatine = info.events.some(e => e.type === 'suple' && /creatina/i.test(e.title));

    const slots: Slot[] = [];
    diet.meals.forEach(meal => {
        const entry = info.entries.find(e => e.occ === meal.key);
        const plannedId = plannedDishId(meal, date, day, range.entries);
        const sub = trainKey === 'pesas' && meal.key === 'des' ? ' · pre-entreno' : trainKey === 'pesas' && meal.key === 'alm' ? ' · post-entreno' : '';
        slots.push({
            sortKey: meal.time,
            time: entry ? entry.time : meal.time,
            dot: tint(meal.intent).solid,
            node: <MealSlotCard meal={meal} label={meal.name + sub} entry={entry} plannedId={plannedId} ctx={ctx}
                                status={mealStatus(entry, meal, date, today, ctx)}
                                onRegister={() => openMeal({date, occ: meal.key, entry})}
                                onPickOption={dish => saveDay.mutate({date, changes: {overrides: {[meal.key]: dish._id}}})}/>,
        });
    });
    info.entries.filter(isExtra).forEach(e => slots.push({
        sortKey: e.time,
        time: e.time,
        dot: 'var(--consus-bg-warning-solid)',
        node: (
            <button type={'button'} onClick={() => openMeal({date, occ: EXTRA, entry: e})}
                    className={'mt-[var(--consus-space-2)] flex cursor-pointer flex-col gap-[4px] rounded-[var(--consus-radius-lg)] border border-dashed border-warning-line bg-surface px-[var(--consus-space-4)] py-[var(--consus-space-3)] text-left'}>
                <div className={'flex flex-wrap items-center gap-[var(--consus-space-2)]'}>
                    <Badge intent={'warning'} variant={'soft'} size={'sm'}>Fuera del plan</Badge>
                    <Text size={'sm'} weight={'semiBold'}>{ingredientsLine(e.items, food)}</Text>
                </div>
                <Text size={'xs'} color={'muted'}>
                    {fmt(calc(e.items, food).kcal)} kcal · rompe el intervalo entre comidas{e.note ? ' · ' + e.note : ''}
                </Text>
            </button>
        ),
    }));
    info.events.forEach(e => slots.push({
        sortKey: e.time,
        time: e.time,
        dot: tint(eventIntent(e)).solid,
        node: <EventSlot typeLabel={EV[e.type]?.label || 'Otro'} intent={eventIntent(e)} title={eventTitle(e)} detail={e.detail}
                         onClick={() => openEvent({date, event: e})}/>,
    }));
    /* El entrenamiento que la dieta planea para hoy y todavía no se registró. */
    if (trainKey !== 'descanso' && !info.events.some(e => e.type === 'entreno') && date >= today) {
        slots.push({
            sortKey: train.time,
            time: train.time,
            dot: 'var(--consus-border-strong)',
            node: <EventSlot typeLabel={'Planeado'} intent={'neutral'} title={train.hero} detail={'Tocá para registrarlo'}
                             background={'var(--consus-bg-surface-sunken)'}
                             onClick={() => openEvent({date, type: 'entreno', preset: {time: train.time, title: train.title, value: train.minutes}})}/>,
        });
    }
    slots.sort((a, b) => a.sortKey.localeCompare(b.sortKey));

    const tips = (diet.notes || '').split('\n').map(l => l.trim()).filter(Boolean);
    const tipList = tips.length ? tips : DEFAULT_TIPS;
    const eyebrow = date === today ? 'Hoy' : date === addDays(today, -1) ? 'Ayer' : date > today ? 'Próximamente' : 'Diario';
    const badges: { label: string, intent: Intent, solid?: boolean }[] = [
        {label: train.hero, intent: train.intent, solid: true},
        ...(takesCreatine ? [{label: tookCreatine ? 'Creatina tomada' : 'Creatina pendiente', intent: (tookCreatine ? 'success' : 'warning') as Intent}] : []),
        {label: `${diet.name} · ${info.done} de ${diet.meals.length} en la dieta`, intent: 'neutral'},
    ];

    return (
        <section className={'flex flex-col gap-[var(--consus-space-6)]'}>
            <DayHero eyebrow={eyebrow} dateLabel={`${DOW[d0.getDay()]} ${d0.getDate()} de ${MES[d0.getMonth()]}`}
                     date={date} isToday={date === today} onDate={setDate}
                     onPrev={() => setDate(addDays(date, -1))} onNext={() => setDate(addDays(date, 1))} onToday={() => setDate(today)}
                     totals={info.tot} goals={diet.goals}
                     badges={badges}/>

            <div className={'flex flex-wrap items-start gap-[var(--consus-space-6)]'}>
                <div className={'flex min-w-0 flex-[999_1_560px] flex-col gap-[var(--consus-space-4)]'}>
                    {slots.map((s, i) => <TimelineRow key={i} time={s.time} dot={s.dot}>{s.node}</TimelineRow>)}
                    <div className={'flex flex-wrap gap-[var(--consus-space-2)] pl-[72px]'}>
                        <Button size={'sm'} variant={'outline'} intent={'neutral'} onClick={() => openEvent({date})}>+ Evento</Button>
                        <Button size={'sm'} variant={'ghost'} intent={'neutral'} onClick={() => openMeal({date, occ: EXTRA})}>+ Algo fuera del plan</Button>
                    </div>
                </div>
                <aside className={'flex min-w-0 flex-[1_1_300px] flex-col gap-[var(--consus-space-5)]'}>
                    <HabitsCard date={date} day={day}/>
                    <DayNoteCard date={date} day={day}/>
                    <TipCard tip={tipList[d0.getDate() % tipList.length]}/>
                </aside>
            </div>
        </section>
    );
};
