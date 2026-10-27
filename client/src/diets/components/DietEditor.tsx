import {useEffect, useRef, useState} from "react";
import {Button, Card, Heading, Input, Select, Text, Textarea} from "@consus/react-ui";
import {Diet, DietGoals} from "../diet.interface";
import {toDietPayload} from "../diet.service";
import {useRemoveDiet, useUpdateDiet} from "../diet.hooks";
import {PAL, TRAIN, TRAINING_ORDER} from "../diet.constants";
import {useDishes, useDishLookup} from "../../dishes/dish.hooks";
import {catOf} from "../../dishes/dish.constants";
import {Dish} from "../../dishes/dish.interface";
import {useFoodLookup} from "../../foods/food.hooks";
import {calc} from "../../foods/food.utils";
import {fmt, num, uid} from "../../shared/format.utils";
import {DOWS} from "../../shared/date.utils";
import {tint} from "../../shared/intent.utils";
import {CodeTile} from "../../shared/components/CodeTile";

interface Props {
    diet: Diet;
    isActive: boolean;
    canDelete: boolean;
    onActivate: () => void;
    onDuplicate: () => void;
    onDeleted: () => void;
}

const AUTOSAVE_MS = 700;

const GOAL_FIELDS: [keyof DietGoals, string][] = [['kcal', 'Calorías (kcal)'], ['p', 'Proteína (g)'], ['c', 'Carbohidratos (g)'], ['g', 'Grasas (g)']];

/**
 * El editor de una dieta, con autoguardado.
 *
 * Se edita un borrador local y se manda entero un rato después del último
 * cambio. Mandar cada tecla haría que la respuesta de un pedido viejo pise lo que
 * se sigue escribiendo; con el borrador, el server solo confirma.
 */
export const DietEditor = ({diet, isActive, canDelete, onActivate, onDuplicate, onDeleted}: Props) => {
    const [draft, setDraft] = useState<Diet>(diet);
    /* Los números se editan como texto para poder borrar el campo sin que salte a 0. */
    const [goalText, setGoalText] = useState<Record<string, string>>(() =>
        Object.fromEntries(GOAL_FIELDS.map(([k]) => [k, String(diet.goals[k])])));
    const [pending, setPending] = useState(false);
    const update = useUpdateDiet();
    const remove = useRemoveDiet();
    const [dishes] = useDishes();
    const dish = useDishLookup();
    const food = useFoodLookup();
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const latest = useRef(draft);

    const flush = () => {
        clearTimeout(timer.current);
        update.mutate({id: diet._id, diet: toDietPayload(latest.current)}, {onSettled: () => setPending(false)});
    };
    /* Si se sale del editor con cambios sin mandar, se mandan igual. */
    useEffect(() => () => {
        if (timer.current) {
            clearTimeout(timer.current);
            update.mutate({id: diet._id, diet: toDietPayload(latest.current)});
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const change = (fn: (d: Diet) => Diet) => {
        setDraft(prev => {
            const next = fn(prev);
            latest.current = next;
            return next;
        });
        setPending(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
            timer.current = undefined;
            flush();
        }, AUTOSAVE_MS);
    };
    const changeMeal = (j: number, changes: Partial<Diet['meals'][number]>) =>
        change(d => ({...d, meals: d.meals.map((m, k) => k === j ? {...m, ...changes} : m)}));

    const avgOption = (options: string[]) => {
        const ks = options.map(id => dish(id)).filter((x): x is Dish => !!x).map(x => calc(x.items, food).kcal);
        return ks.length ? ks.reduce((a, b) => a + b, 0) / ks.length : 0;
    };
    const optionsTotal = draft.meals.reduce((a, m) => a + avgOption(m.options), 0);
    const targetsTotal = draft.meals.reduce((a, m) => a + num(m.target), 0);
    const offTarget = Math.abs(optionsTotal - draft.goals.kcal) > draft.goals.kcal * 0.1;

    const onDelete = async () => {
        clearTimeout(timer.current);
        timer.current = undefined;
        await remove.mutateAsync(diet._id);
        onDeleted();
    };

    return (
        <Card padding={'lg'} elevation={1} radius={'lg'}>
            <div className={'flex flex-col gap-[var(--consus-space-6)]'}>
                <div className={'flex flex-wrap items-end justify-between gap-[var(--consus-space-3)]'}>
                    <div className={'flex flex-col gap-[2px]'}>
                        <Text size={'xs'} weight={'semiBold'} color={'subtle'} uppercase>
                            {isActive ? 'Editando la dieta activa' : 'Editando'} · {pending || update.isPending ? 'guardando…' : 'guardado'}
                        </Text>
                        <Heading level={2} size={'lg'}>{draft.name || 'Sin nombre'}</Heading>
                    </div>
                    <div className={'flex flex-wrap gap-[var(--consus-space-2)]'}>
                        {!isActive && <Button size={'sm'} intent={'brand'} onClick={onActivate}>Usar esta dieta</Button>}
                        <Button size={'sm'} variant={'outline'} intent={'neutral'} onClick={onDuplicate}>Duplicar</Button>
                        {canDelete && <Button size={'sm'} variant={'ghost'} intent={'danger'} loading={remove.isPending} onClick={onDelete}>Eliminar</Button>}
                    </div>
                </div>

                <div className={'grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-[var(--consus-space-4)]'}>
                    <Input label={'Nombre'} value={draft.name} onTextChange={v => change(d => ({...d, name: v}))}/>
                    <Input label={'Objetivo'} value={draft.objective} placeholder={'Ej.: ganar 6 kg de músculo en 4 meses'}
                           onTextChange={v => change(d => ({...d, objective: v}))}/>
                </div>

                <div className={'flex flex-col gap-[var(--consus-space-3)]'}>
                    <div className={'flex flex-wrap items-baseline justify-between gap-[var(--consus-space-2)]'}>
                        <Text size={'md'} weight={'bold'}>Objetivos diarios</Text>
                        <Text size={'xs'} intent={offTarget ? 'warning' : undefined} color={offTarget ? undefined : 'subtle'}>
                            Las opciones suman ~{fmt(optionsTotal)} kcal en promedio · objetivos por comida: {fmt(targetsTotal)} kcal
                        </Text>
                    </div>
                    <div className={'grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-[var(--consus-space-3)]'}>
                        {GOAL_FIELDS.map(([k, label]) => (
                            <Input key={k} label={label} type={'number'} value={goalText[k]}
                                   onTextChange={v => {
                                       setGoalText(t => ({...t, [k]: v}));
                                       change(d => ({...d, goals: {...d.goals, [k]: num(v)}}));
                                   }}/>
                        ))}
                    </div>
                </div>

                <div className={'flex flex-col gap-[var(--consus-space-2)]'}>
                    <Text size={'md'} weight={'bold'}>Comidas y opciones</Text>
                    <Text size={'xs'} color={'subtle'}>Cada comida tiene sus opciones intercambiables. Al registrar elegís una y, si hace falta, ajustás cantidades.</Text>
                    {draft.meals.map((m, j) => {
                        const t = tint(m.intent || 'neutral');
                        const addable = dishes.filter(d => !m.options.includes(d._id));
                        return (
                            <div key={m.key} className={'mt-[var(--consus-space-2)] flex flex-col gap-[var(--consus-space-3)] rounded-[var(--consus-radius-lg)] p-[var(--consus-space-4)]'}
                                 style={{background: t.bg}}>
                                <div className={'flex flex-wrap items-center gap-[var(--consus-space-3)]'}>
                                    <span aria-hidden className={'size-[12px] flex-shrink-0 rounded-full'} style={{background: t.solid}}/>
                                    <div className={'min-w-0 flex-[1_1_180px]'}>
                                        <Input size={'sm'} value={m.name} aria-label={'Nombre de la comida'} onTextChange={v => changeMeal(j, {name: v})}/>
                                    </div>
                                    <input type={'time'} value={m.time} aria-label={'Horario'} className={'native-control'} style={{height: 32}}
                                           onChange={e => e.target.value && changeMeal(j, {time: e.target.value})}/>
                                    <div className={'flex items-center gap-[var(--consus-space-2)]'}>
                                        <div className={'w-[80px]'}>
                                            <Input size={'sm'} type={'number'} value={String(m.target)} aria-label={'Calorías objetivo'}
                                                   onTextChange={v => changeMeal(j, {target: num(v)})}/>
                                        </div>
                                        <Text size={'xs'} color={'muted'}>kcal</Text>
                                    </div>
                                    <Button size={'sm'} variant={'ghost'} intent={'danger'}
                                            onClick={() => change(d => ({...d, meals: d.meals.filter((_, k) => k !== j)}))}>Quitar comida</Button>
                                </div>
                                <div className={'grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-[var(--consus-space-2)]'}>
                                    {m.options.map(id => dish(id)).filter((x): x is Dish => !!x).map(d => {
                                        const c = calc(d.items, food);
                                        return (
                                            <div key={d._id} className={'flex items-center gap-[var(--consus-space-2)] rounded-[var(--consus-radius-md)] border border-line-muted bg-surface p-[var(--consus-space-2)]'}>
                                                <CodeTile code={d.code} photo={d.photo} intent={catOf(d.occ).intent} size={44}/>
                                                <div className={'flex min-w-0 flex-1 flex-col'}>
                                                    <Text size={'xs'} weight={'semiBold'} truncate>{d.name}</Text>
                                                    <Text size={'xxs'} color={'subtle'}>{d.code} · {fmt(c.kcal)} kcal · {fmt(c.p)} g P</Text>
                                                </div>
                                                <Button size={'sm'} variant={'ghost'} intent={'neutral'} iconOnly aria-label={'Quitar opción ' + d.name}
                                                        onClick={() => changeMeal(j, {options: m.options.filter(q => q !== d._id)})}>×</Button>
                                            </div>
                                        );
                                    })}
                                    <div className={'flex min-h-[62px] items-center'}>
                                        <Select size={'sm'} items={addable.map(d => ({id: d._id, label: `${d.code} · ${d.name}`}))} selected={null}
                                                render={'label'} placeholder={'+ Agregar opción…'} aria-label={'Agregar opción a ' + m.name}
                                                className={'w-full'}
                                                onChange={(it: { id: string }) => changeMeal(j, {options: [...m.options, it.id]})}/>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                    <div className={'flex'}>
                        <Button size={'sm'} variant={'outline'} intent={'neutral'}
                                onClick={() => change(d => ({...d, meals: [...d.meals, {key: uid(), name: 'Colación', time: '11:30', target: 300, intent: PAL[d.meals.length % PAL.length], options: []}]}))}>
                            + Agregar comida
                        </Button>
                    </div>
                </div>

                <div className={'flex flex-col gap-[var(--consus-space-2)]'}>
                    <Text size={'md'} weight={'bold'}>Días de entrenamiento</Text>
                    <Text size={'xs'} color={'subtle'}>Tocá un día para alternar entre descanso, pesas y cardio.</Text>
                    <div className={'grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-[var(--consus-space-2)]'}>
                        {[1, 2, 3, 4, 5, 6, 0].map(dw => {
                            const k = draft.training?.[String(dw)] || 'descanso';
                            const bg = k === 'pesas' ? 'var(--consus-bg-brand-soft)' : k === 'cardio' ? 'var(--consus-bg-info-soft)' : 'var(--consus-bg-surface-sunken)';
                            const fg = k === 'pesas' ? 'var(--consus-fg-brand)' : k === 'cardio' ? 'var(--consus-fg-info)' : 'var(--consus-fg-subtle)';
                            return (
                                <button key={dw} type={'button'} aria-label={`${DOWS[dw]}: ${TRAIN[k].short}`}
                                        className={'flex cursor-pointer flex-col items-center gap-[2px] rounded-[var(--consus-radius-md)] px-[var(--consus-space-2)] py-[var(--consus-space-3)] select-none hover:shadow-1'}
                                        style={{background: bg}}
                                        onClick={() => change(d => {
                                            const nextType = TRAINING_ORDER[(TRAINING_ORDER.indexOf(k) + 1) % TRAINING_ORDER.length];
                                            const training = {...(d.training || {})};
                                            if (nextType === 'descanso') delete training[String(dw)];
                                            else training[String(dw)] = nextType;
                                            return {...d, training};
                                        })}>
                                    <Text size={'sm'} weight={'bold'}>{DOWS[dw]}</Text>
                                    <Text size={'xxs'} weight={'semiBold'} style={{color: fg}}>{TRAIN[k].short}</Text>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <Textarea label={'Reglas y notas'} value={draft.notes} rows={5}
                          placeholder={'Alimentos a evitar, hábitos, recordatorios… (cada renglón aparece como tip del día)'}
                          onChange={v => change(d => ({...d, notes: v}))}/>
            </div>
        </Card>
    );
};
