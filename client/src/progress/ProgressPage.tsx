import {useMemo, useState} from "react";
import {useNavigate} from "react-router-dom";
import {Badge, Button, Card, Heading, Loader, Meter, Stat, Text} from "@consus/react-ui";
import {useWeights, useDiaryRange} from "../diary/diary.hooks";
import {useDiaryContext} from "../diary/diaryContext.hooks";
import {DiaryContext, dayInfo, trainingOf} from "../diary/diary.logic";
import {useDiaryModals} from "../diary/DiaryModals";
import {Onboarding} from "../diary/components/Onboarding";
import {useProfile} from "../profile/profile.hooks";
import {Profile} from "../profile/profile.interface";
import {addDays, DOWS, iso, MES, mondayOf, parse, todayIso} from "../shared/date.utils";
import {cap, fmt, kg, num} from "../shared/format.utils";
import {PageHeader} from "../shared/components/PageHeader";
import {recommend, weekAverage} from "./progress.utils";
import {GoalModal} from "./components/GoalModal";
import {DiaryEvent} from "../diary/diary.interface";

export const ProgressPage = () => {
    const [ctx, ctxLoading] = useDiaryContext();
    const [profile, profileLoading] = useProfile();
    const [weights, weightsLoading] = useWeights();
    if (ctxLoading || profileLoading || weightsLoading) return <div className={'flex h-[60vh] items-center justify-center'}><Loader/></div>;
    if (!ctx) return <Onboarding/>;
    return <ProgressView ctx={ctx} profile={profile} weights={weights}/>;
};

const ProgressView = ({ctx, profile, weights}: { ctx: DiaryContext, profile: Profile, weights: DiaryEvent[] }) => {
    const navigate = useNavigate();
    const {openEvent} = useDiaryModals();
    const [goalOpen, setGoalOpen] = useState(false);
    const today = todayIso();
    const goals = ctx.diet.goals;
    const openDay = (d: string) => navigate(d === today ? '/hoy' : `/hoy?fecha=${d}`);

    // ── Peso ──
    const sorted = weights;
    const lastWeight = sorted.length ? num(sorted[sorted.length - 1].value) : null;
    const start = profile.startWeight ?? (sorted.length ? num(sorted[0].value) : null);
    const target = profile.targetWeight;
    const curMon = mondayOf(today);
    const curAvg = weekAverage(sorted, curMon) ?? weekAverage(sorted, addDays(curMon, -7)) ?? lastWeight ?? start;
    const hasGoal = start != null && target != null && start !== target;
    const gaining = hasGoal ? target! > start! : true;
    const span = hasGoal ? Math.abs(target! - start!) : 1;
    const advanced = hasGoal && curAvg != null ? Math.max(0, gaining ? curAvg - start! : start! - curAvg) : 0;

    const wkMons = Array.from({length: 6}, (_, i) => addDays(curMon, -7 * (5 - i)));
    const avgs = wkMons.map(m => weekAverage(sorted, m));
    const valid = avgs.filter((x): x is number => x != null);
    const lo = Math.min(...valid, start ?? Infinity) - 0.6;
    const hi = Math.max(...valid, start ?? -Infinity) + 0.4;
    const a2 = avgs[5] ?? avgs[4], a0 = avgs[3] ?? avgs[2];
    const rate = a2 != null && a0 != null ? (a2 - a0) / 2 : 0;
    const rec = recommend(rate, gaining);

    // ── Semana ──
    const [weekRef, setWeekRef] = useState(today);
    const mon = mondayOf(weekRef);
    const days = Array.from({length: 7}, (_, i) => addDays(mon, i));
    const [weekRange] = useDiaryRange(mon, days[6]);
    const infos = useMemo(() => days.map(d => d <= today ? dayInfo(d, weekRange.entries, weekRange.events, today, ctx) : null),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [weekRange, ctx, mon, today]);
    const logged = infos.filter((x): x is NonNullable<typeof x> => !!x && x.entries.length > 0);
    const avg = (k: 'kcal' | 'p') => logged.length ? logged.reduce((a, x) => a + x.tot[k], 0) / logged.length : 0;
    const maxK = Math.max(goals.kcal * 1.25, ...infos.map(x => x ? x.tot.kcal : 0));
    const weekEvents = infos.flatMap(x => x ? x.events : []);
    const trainings = weekEvents.filter(e => e.type === 'entreno').length;
    const digestion = weekEvents.filter(e => e.type === 'digestion').length;
    const pd0 = parse(mon), pd6 = parse(days[6]);
    const avgK = avg('kcal');

    // ── Mes ──
    const [calRef, setCalRef] = useState(today);
    const cr = parse(calRef);
    const first = new Date(cr.getFullYear(), cr.getMonth(), 1);
    const calStart = addDays(iso(first), -((first.getDay() + 6) % 7));
    const [monthRange] = useDiaryRange(calStart, addDays(calStart, 41));
    const cells = useMemo(() => {
        const out: { date: string, day: number, inMonth: boolean, info: ReturnType<typeof dayInfo> | null }[] = [];
        for (let i = 0; i < 42; i++) {
            const d = addDays(calStart, i), pd = parse(d);
            if (i >= 35 && pd.getMonth() !== cr.getMonth()) break;
            out.push({date: d, day: pd.getDate(), inMonth: pd.getMonth() === cr.getMonth(), info: d <= today ? dayInfo(d, monthRange.entries, monthRange.events, today, ctx) : null});
        }
        return out;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [monthRange, calStart, ctx, today]);

    return (
        <section className={'flex flex-col gap-[var(--consus-space-6)]'}>
            <PageHeader eyebrow={'Progreso'} title={target ? `Camino a ${kg(target).replace(',0', '')} kg` : 'Tu progreso'}
                        description={
                            <button type={'button'} onClick={() => navigate('/dietas')} className={'flex cursor-pointer items-center gap-[var(--consus-space-2)]'}>
                                <Text size={'sm'} color={'muted'}>Medido contra la dieta activa:</Text>
                                <Badge intent={'brand'} variant={'soft'} size={'sm'} bordered>{ctx.diet.name}</Badge>
                            </button>
                        }
                        actions={<>
                            <Button intent={'neutral'} variant={'ghost'} onClick={() => setGoalOpen(true)}>Editar objetivo</Button>
                            <Button intent={'brand'} variant={'outline'} onClick={() => openEvent({date: today, type: 'peso'})}>Registrar peso</Button>
                        </>}/>

            <div className={'flex flex-wrap items-stretch gap-[var(--consus-space-5)]'}>
                <div className={'flex min-w-0 flex-[1_1_320px] flex-col gap-[var(--consus-space-4)] rounded-[var(--consus-radius-xl)] bg-brand-soft p-[var(--consus-space-6)]'}>
                    <Stat label={'Peso actual (promedio semanal)'} size={'xlg'}
                          value={curAvg != null ? kg(curAvg) + ' kg' : '—'}
                          hint={start != null && curAvg != null ? `Empezaste en ${kg(start)} kg · ${curAvg >= start ? '+' : ''}${kg(curAvg - start)} kg` : 'Registrá tu peso para ver la evolución'}/>
                    {hasGoal ? (
                        <div className={'flex flex-col gap-[var(--consus-space-1)]'}>
                            <Meter value={advanced} max={span} intent={'brand'} thickness={10} label={'Avance hacia el peso objetivo'}/>
                            <div className={'flex justify-between'}>
                                <Text size={'xs'} color={'muted'}>{kg(start!)} kg</Text>
                                <Text size={'xs'} weight={'semiBold'}>{Math.round(advanced / span * 100)}% del camino</Text>
                                <Text size={'xs'} color={'muted'}>{kg(target!)} kg</Text>
                            </div>
                        </div>
                    ) : (
                        <Button size={'sm'} intent={'brand'} variant={'outline'} onClick={() => setGoalOpen(true)}>Definir objetivo de peso</Button>
                    )}
                    <Card padding={'md'} radius={'lg'}>
                        <div className={'flex flex-col gap-[var(--consus-space-2)]'}>
                            <div className={'flex flex-wrap items-center gap-[var(--consus-space-2)]'}>
                                <Badge intent={rec.intent} variant={'solid'} size={'sm'}>{rec.title}</Badge>
                                <Text size={'sm'} weight={'semiBold'}>{rate >= 0 ? '+' : ''}{kg(rate)} kg por semana</Text>
                            </div>
                            <Text size={'xs'} color={'muted'} pretty>{valid.length >= 2 ? rec.text : 'Con al menos dos semanas de pesadas aparece la recomendación.'}</Text>
                        </div>
                    </Card>
                </div>
                <div className={'min-w-0 flex-[999_1_480px]'}>
                    <Card padding={'lg'} elevation={1} radius={'lg'} className={'h-full'}>
                        <div className={'flex h-full flex-col gap-[var(--consus-space-4)]'}>
                            <div className={'flex flex-wrap justify-between gap-[var(--consus-space-2)]'}>
                                <Text size={'md'} weight={'semiBold'}>Promedio semanal de peso</Text>
                                <Text size={'xs'} color={'subtle'}>Meta: {gaining ? '+' : '−'}0,25 a 0,5 kg por semana</Text>
                            </div>
                            <div className={'grid min-h-[200px] flex-1 grid-cols-6 items-end gap-[var(--consus-space-4)] border-b border-line'}>
                                {wkMons.map((m, i) => (
                                    <div key={m} className={'flex h-full flex-col items-center justify-end gap-[6px]'}>
                                        <Text size={'xs'} weight={'semiBold'}>{avgs[i] != null ? kg(avgs[i]!) : '—'}</Text>
                                        <div className={'w-full max-w-[56px] rounded-t-[var(--consus-radius-md)]'}
                                             style={{
                                                 height: avgs[i] != null && hi > lo ? ((avgs[i]! - lo) / (hi - lo) * 100) + '%' : '2%',
                                                 background: i === 5 ? 'var(--consus-bg-brand-solid)' : 'var(--consus-bg-brand-soft)',
                                             }}/>
                                    </div>
                                ))}
                            </div>
                            <div className={'grid grid-cols-6 gap-[var(--consus-space-4)]'}>
                                {wkMons.map(m => (
                                    <Text key={m} size={'xxs'} color={'subtle'} align={'center'}>{parse(m).getDate()} {MES[parse(m).getMonth()].slice(0, 3)}</Text>
                                ))}
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            <div className={'flex flex-wrap items-center justify-between gap-[var(--consus-space-3)]'}>
                <Heading level={2} size={'lg'}>Semana del {pd0.getDate()} de {MES[pd0.getMonth()]} al {pd6.getDate()} de {MES[pd6.getMonth()]}</Heading>
                <div className={'flex gap-[var(--consus-space-2)]'}>
                    <Button variant={'outline'} intent={'neutral'} iconOnly aria-label={'Semana anterior'} onClick={() => setWeekRef(addDays(weekRef, -7))}>‹</Button>
                    <Button variant={'outline'} intent={'neutral'} iconOnly aria-label={'Semana siguiente'} onClick={() => setWeekRef(addDays(weekRef, 7))}>›</Button>
                </div>
            </div>
            <div className={'grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-[var(--consus-space-5)]'}>
                {[
                    {label: 'Calorías promedio', value: fmt(avgK), hint: `Objetivo ${fmt(goals.kcal)} · ${logged.length} días`, intent: avgK >= goals.kcal * 0.92 ? 'success' : 'warning'},
                    {label: 'Proteína promedio', value: fmt(avg('p')) + ' g', hint: `Objetivo ${goals.p} g`, intent: avg('p') >= goals.p * 0.9 ? 'success' : 'warning'},
                    {label: 'Cumplimiento del plan', value: (logged.length ? Math.round(logged.reduce((a, x) => a + x.pct, 0) / logged.length) : 0) + '%', hint: `${logged.reduce((a, x) => a + x.done, 0)} comidas según el plan`},
                    {label: 'Entrenamientos', value: String(trainings), hint: digestion ? `${digestion} episodios digestivos anotados` : 'Sin molestias digestivas'},
                ].map(st => (
                    <Card key={st.label} padding={'md'} elevation={1} radius={'lg'}>
                        <Stat label={st.label} value={st.value} hint={st.hint} intent={(st as any).intent} size={'lg'}/>
                    </Card>
                ))}
            </div>
            <Card padding={'lg'} elevation={1} radius={'lg'}>
                <div className={'flex flex-col gap-[var(--consus-space-4)]'}>
                    <div className={'flex flex-wrap justify-between gap-[var(--consus-space-2)]'}>
                        <Text size={'md'} weight={'semiBold'}>Calorías por día</Text>
                        <Text size={'xs'} color={'subtle'}>Línea punteada: objetivo {fmt(goals.kcal)} kcal</Text>
                    </div>
                    <div className={'relative grid h-[200px] grid-cols-7 items-end gap-[var(--consus-space-3)] border-b border-line'}>
                        <div aria-hidden className={'pointer-events-none absolute right-0 left-0 border-t-2 border-dashed border-line-strong'}
                             style={{bottom: (goals.kcal / maxK * 100) + '%'}}/>
                        {days.map((d, i) => {
                            const k = infos[i]?.tot.kcal || 0;
                            return (
                                <button key={d} type={'button'} onClick={() => openDay(d)} aria-label={`Abrir ${d}`}
                                        className={'flex h-full cursor-pointer flex-col items-center justify-end gap-[4px]'}>
                                    <Text size={'xxs'} color={'muted'}>{k ? fmt(k) : ''}</Text>
                                    <div className={'w-full max-w-[48px] rounded-t-[var(--consus-radius-sm)]'}
                                         style={{height: (k / maxK * 100) + '%', background: k >= goals.kcal * 0.92 ? 'var(--consus-bg-success-solid)' : 'var(--consus-bg-brand-solid)'}}/>
                                </button>
                            );
                        })}
                    </div>
                    <div className={'grid grid-cols-7 gap-[var(--consus-space-3)]'}>
                        {days.map(d => {
                            const p = parse(d), tr = trainingOf(ctx.diet, d);
                            return (
                                <div key={d} className={'flex flex-col items-center'}>
                                    <Text size={'xs'} weight={'semiBold'}>{DOWS[p.getDay()]}</Text>
                                    <Text size={'xxs'} color={'subtle'}>{p.getDate()}{tr !== 'descanso' ? ' · ' + tr : ''}</Text>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </Card>

            <div className={'flex flex-wrap items-center justify-between gap-[var(--consus-space-3)]'}>
                <Heading level={2} size={'lg'}>{cap(MES[cr.getMonth()])} {cr.getFullYear()}</Heading>
                <div className={'flex gap-[var(--consus-space-2)]'}>
                    <Button variant={'outline'} intent={'neutral'} iconOnly aria-label={'Mes anterior'}
                            onClick={() => setCalRef(iso(new Date(cr.getFullYear(), cr.getMonth() - 1, 1)))}>‹</Button>
                    <Button variant={'outline'} intent={'neutral'} iconOnly aria-label={'Mes siguiente'}
                            onClick={() => setCalRef(iso(new Date(cr.getFullYear(), cr.getMonth() + 1, 1)))}>›</Button>
                </div>
            </div>
            <Card padding={'md'} elevation={1} radius={'lg'}>
                <div className={'grid grid-cols-7 gap-[var(--consus-space-2)]'}>
                    {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(h => (
                        <Text key={h} size={'xs'} weight={'semiBold'} color={'subtle'} align={'center'}>{h}</Text>
                    ))}
                    {cells.map(c => {
                        const has = !!c.info && c.info.entries.length > 0;
                        const train = c.info?.events.find(e => e.type === 'entreno');
                        const bg = c.date > today ? 'var(--consus-bg-surface-sunken)'
                            : !has ? 'var(--consus-bg-surface)'
                                : c.info!.pct >= 85 ? 'var(--consus-bg-success-soft)'
                                    : c.info!.pct >= 60 ? 'var(--consus-bg-warning-soft)' : 'var(--consus-bg-danger-soft)';
                        return (
                            <button key={c.date} type={'button'} onClick={() => openDay(c.date)}
                                    className={'flex min-h-[84px] cursor-pointer flex-col gap-[2px] overflow-hidden rounded-[var(--consus-radius-md)] p-[var(--consus-space-2)] text-left hover:border-line-strong'}
                                    style={{background: bg, border: c.date === today ? '2px solid var(--consus-border-brand)' : '1px solid var(--consus-border-muted)', opacity: c.inMonth ? 1 : 0.45}}>
                                <Text size={'sm'} weight={'bold'}>{c.day}</Text>
                                {has && <>
                                    <Text size={'xs'} className={'max-sm:hidden'}>{fmt(c.info!.tot.kcal)} kcal</Text>
                                    <Text size={'xxs'} color={'muted'}>{c.info!.pct}%<span className={'max-sm:hidden'}> del plan</span></Text>
                                </>}
                                {train && <Text size={'xxs'} intent={'brand'} weight={'bold'} truncate>{train.title.split(' · ')[0]}</Text>}
                            </button>
                        );
                    })}
                </div>
            </Card>
            <div className={'flex flex-wrap items-center gap-[var(--consus-space-5)]'}>
                {[{bg: 'var(--consus-bg-success-soft)', label: '85% o más del plan'}, {bg: 'var(--consus-bg-warning-soft)', label: '60–84%'}, {bg: 'var(--consus-bg-danger-soft)', label: 'Menos del 60%'}].map(l => (
                    <div key={l.label} className={'flex items-center gap-[var(--consus-space-2)]'}>
                        <span aria-hidden className={'size-[14px] rounded-[4px] border border-line-muted'} style={{background: l.bg}}/>
                        <Text size={'xs'} color={'muted'}>{l.label}</Text>
                    </div>
                ))}
                <Text size={'xs'} color={'subtle'}>Tocá un día para abrirlo.</Text>
            </div>
            {goalOpen && <GoalModal profile={profile} onClose={() => setGoalOpen(false)}/>}
        </section>
    );
};
