import {Badge, Button, Card, Heading, Meter, ProgressRing, Text} from "@consus/react-ui";
import {Intent} from "../../shared/intent.utils";
import {fmt} from "../../shared/format.utils";
import {DietGoals} from "../../diets/diet.interface";
import {Totals} from "../../foods/food.interface";
import {NativeInput} from "../../shared/components/NativeInput";

interface Props {
    eyebrow: string;
    dateLabel: string;
    date: string;
    isToday: boolean;
    onDate: (date: string) => void;
    onPrev: () => void;
    onNext: () => void;
    onToday: () => void;
    badges: { label: string, intent: Intent, solid?: boolean }[];
    totals: Totals;
    goals: DietGoals;
}

const macro = (label: string, v: number, max: number) => {
    const r = v / (max || 1);
    return {label, v: Math.round(v), max: Math.max(1, max), txt: fmt(v) + '/' + fmt(max) + ' g', intent: (r > 1.1 ? 'warning' : r >= 0.9 ? 'success' : 'brand') as Intent};
};

/* La cabecera del día: qué día es, qué toca (entreno, plan) y cuánto se comió contra el objetivo. */
export const DayHero = ({eyebrow, dateLabel, date, isToday, onDate, onPrev, onNext, onToday, badges, totals, goals}: Props) => {
    const kcalPct = Math.round(totals.kcal / (goals.kcal || 1) * 100);
    const macros = [macro('Proteína', totals.p, goals.p), macro('Carbos', totals.c, goals.c), macro('Grasas', totals.g, goals.g)];
    return (
        <div className={'flex flex-wrap items-stretch gap-[var(--consus-space-6)] rounded-[var(--consus-radius-xl)] bg-brand-soft p-[var(--consus-space-5)] sm:p-[var(--consus-space-7)]'}>
            <div className={'flex min-w-0 flex-[999_1_380px] flex-col justify-between gap-[var(--consus-space-4)]'}>
                <div className={'flex flex-col gap-[var(--consus-space-2)]'}>
                    <Text size={'sm'} weight={'bold'} intent={'brand'} uppercase>{eyebrow}</Text>
                    <Heading level={1} size={'xxlg'} leading={'tight'}>{dateLabel}</Heading>
                    <div className={'mt-[var(--consus-space-2)] flex flex-wrap gap-[var(--consus-space-2)]'}>
                        {badges.map(b => (
                            <Badge key={b.label} intent={b.intent} variant={b.solid ? 'solid' : 'soft'} size={'md'} bordered={!b.solid}>{b.label}</Badge>
                        ))}
                    </div>
                </div>
                <div className={'flex flex-wrap items-center gap-[var(--consus-space-2)]'}>
                    <Button variant={'outline'} intent={'neutral'} iconOnly aria-label={'Día anterior'} onClick={onPrev}>‹</Button>
                    <NativeInput type={'date'} ariaLabel={'Fecha'} value={date} onChange={onDate}/>
                    <Button variant={'outline'} intent={'neutral'} iconOnly aria-label={'Día siguiente'} onClick={onNext}>›</Button>
                    {!isToday && <Button variant={'ghost'} intent={'brand'} onClick={onToday}>Ir a hoy</Button>}
                </div>
            </div>
            <div className={'min-w-0 flex-[1_1_340px]'}>
                <Card padding={'lg'} elevation={2} radius={'xl'}>
                    <div className={'flex flex-wrap items-center gap-[var(--consus-space-5)]'}>
                        <ProgressRing value={Math.min(100, kcalPct)} size={'xl'} intent={kcalPct >= 90 ? 'success' : 'brand'}
                                      label={'Calorías del día contra el objetivo'}/>
                        <div className={'flex min-w-0 flex-[1_1_160px] flex-col gap-[var(--consus-space-3)]'}>
                            <div className={'flex flex-col'}>
                                <Text size={'xlg'} weight={'bold'}>{fmt(totals.kcal)} kcal</Text>
                                <Text size={'xs'} color={'muted'}>
                                    {totals.kcal < goals.kcal ? `Te faltan ${fmt(goals.kcal - totals.kcal)} para las ${fmt(goals.kcal)}` : `Llegaste al objetivo de ${fmt(goals.kcal)}`}
                                </Text>
                            </div>
                            <div className={'flex flex-col gap-[var(--consus-space-2)]'}>
                                {macros.map(m => (
                                    <div key={m.label} className={'grid grid-cols-[76px_minmax(0,1fr)_auto] items-center gap-[var(--consus-space-2)]'}>
                                        <Text size={'xs'} weight={'semiBold'}>{m.label}</Text>
                                        <Meter value={m.v} max={m.max} intent={m.intent} label={m.label}/>
                                        <Text size={'xxs'} color={'muted'} nowrap>{m.txt}</Text>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};
