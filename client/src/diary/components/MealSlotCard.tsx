import {useState} from "react";
import {Badge, Button, Card, Heading, Text} from "@consus/react-ui";
import {DietMeal} from "../../diets/diet.interface";
import {Dish} from "../../dishes/dish.interface";
import {Entry} from "../diary.interface";
import {DiaryContext, MealStatus} from "../diary.logic";
import {calc, ingredientsLine} from "../../foods/food.utils";
import {fmt} from "../../shared/format.utils";
import {tint} from "../../shared/intent.utils";
import {CodeTile} from "../../shared/components/CodeTile";
import {MealDetailModal} from "./MealDetailModal";

interface Props {
    meal: DietMeal;
    /** "Desayuno · pre-entreno". */
    label: string;
    entry?: Entry;
    status: MealStatus;
    plannedId: string | null;
    ctx: DiaryContext;
    onRegister: () => void;
    onPickOption: (dish: Dish) => void;
}

/**
 * Una comida en el timeline del día.
 *
 * Sin registro muestra lo que sugiere el plan, con "Lo comí" (abre el registro
 * con esa opción precargada) y "Cambiar opción". Registrada, muestra lo que se
 * comió de verdad y cuánto se apartó de la receta.
 */
export const MealSlotCard = ({meal, label, entry, status, plannedId, ctx, onRegister, onPickOption}: Props) => {
    const [swapOpen, setSwapOpen] = useState(false);
    const [detailOpen, setDetailOpen] = useState(false);
    const {food, dish} = ctx;
    const t = tint(meal.intent);
    const shown = entry ? dish(entry.dishId) : dish(plannedId);
    const items = entry ? entry.items : (shown?.items || []);
    const tot = calc(items, food);
    const diff = entry && shown ? Math.round(tot.kcal - calc(shown.items, food).kcal) : 0;
    const options = meal.options.map(id => dish(id)).filter((d): d is Dish => !!d);

    return (
        <Card padding={'md'} elevation={1} radius={'lg'}>
            <div className={'flex flex-col gap-[var(--consus-space-4)]'}>
                {/* El encabezado abre el detalle; los botones de abajo quedan afuera para no disparar las dos cosas. */}
                <div role={'button'} tabIndex={0} aria-label={'Ver detalle de ' + label} onClick={() => setDetailOpen(true)}
                     onKeyDown={e => {
                         if (e.key === 'Enter' || e.key === ' ') {
                             e.preventDefault();
                             setDetailOpen(true);
                         }
                     }}
                     className={'-m-[var(--consus-space-2)] flex cursor-pointer items-start gap-[var(--consus-space-4)] rounded-[var(--consus-radius-lg)] p-[var(--consus-space-2)] hover:bg-surface-sunken'}>
                    <CodeTile code={shown ? shown.code : '—'} photo={shown?.photo} intent={meal.intent} size={84} fontSize={26}
                              className={'rounded-[var(--consus-radius-lg)]'}/>
                    <div className={'flex min-w-0 flex-1 flex-col gap-[var(--consus-space-1)]'}>
                        <div className={'flex flex-wrap items-start justify-between gap-[var(--consus-space-3)]'}>
                            <Text size={'xs'} weight={'bold'} uppercase style={{color: t.fg}}>{label}</Text>
                            <Badge intent={status.intent} variant={'soft'} size={'sm'} dot>{status.status}</Badge>
                        </div>
                        <Heading level={3} size={'lg'} leading={'tight'}>{shown ? shown.name : entry ? 'Armada a mano' : 'Sin opciones en la dieta'}</Heading>
                        <Text size={'xs'} color={'muted'} lines={2}>{ingredientsLine(items, food)}</Text>
                        <div className={'mt-[var(--consus-space-1)] flex flex-wrap gap-[var(--consus-space-4)]'}>
                            <Text size={'sm'} weight={'semiBold'}>{fmt(tot.kcal)} kcal</Text>
                            <Text size={'sm'} color={'muted'}>{fmt(tot.p)} g proteína</Text>
                            {!!entry && !!shown && Math.abs(diff) >= 30 && (
                                <Text size={'sm'} intent={'warning'} weight={'semiBold'}>{(diff > 0 ? '+' : '') + fmt(diff)} kcal vs. receta</Text>
                            )}
                        </div>
                    </div>
                </div>
                {entry?.note && (
                    <div className={'rounded-[var(--consus-radius-md)] bg-surface-sunken px-[var(--consus-space-3)] py-[var(--consus-space-2)]'}>
                        <Text size={'xs'} color={'muted'}>{entry.note}</Text>
                    </div>
                )}
                <div className={'flex flex-wrap items-center gap-[var(--consus-space-2)]'}>
                    <Button size={'sm'} intent={entry ? 'neutral' : 'brand'} variant={entry ? 'outline' : 'solid'} onClick={onRegister}>
                        {entry ? 'Editar' : 'Lo comí'}
                    </Button>
                    {!entry && options.length > 1 && (
                        <Button size={'sm'} variant={'ghost'} intent={'neutral'} onClick={() => setSwapOpen(o => !o)}>
                            {swapOpen ? 'Cerrar opciones' : 'Cambiar opción'}
                        </Button>
                    )}
                    <Text size={'xs'} color={'subtle'} className={'ml-auto'}>
                        {entry ? `Registrado ${entry.time} · plan ${meal.time}` : `Plan ${meal.time} · objetivo ~${meal.target} kcal`}
                    </Text>
                </div>
                {!entry && swapOpen && (
                    <div className={'grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-[var(--consus-space-2)] border-t border-line-muted pt-[var(--consus-space-3)]'}>
                        {options.map(d => {
                            const selected = d._id === plannedId;
                            const c = calc(d.items, food);
                            return (
                                <button key={d._id} type={'button'} aria-pressed={selected}
                                        onClick={() => {
                                            onPickOption(d);
                                            setSwapOpen(false);
                                        }}
                                        className={'flex cursor-pointer items-center gap-[var(--consus-space-2)] rounded-[var(--consus-radius-md)] p-[var(--consus-space-2)] text-left hover:border-brand-line'}
                                        style={{border: selected ? '2px solid var(--consus-border-brand)' : '1px solid var(--consus-border-default)', background: selected ? 'var(--consus-bg-brand-soft)' : 'var(--consus-bg-surface)'}}>
                                    <CodeTile code={d.code} photo={d.photo} intent={meal.intent} size={36}/>
                                    <div className={'flex min-w-0 flex-col'}>
                                        <Text size={'xs'} weight={'semiBold'} truncate>{d.name}</Text>
                                        <Text size={'xxs'} color={'subtle'}>{fmt(c.kcal)} kcal · {fmt(c.p)} g P</Text>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
            {detailOpen && (
                <MealDetailModal meal={meal} label={label} entry={entry} status={status} shown={shown} items={items} ctx={ctx}
                                 onRegister={onRegister} onClose={() => setDetailOpen(false)}/>
            )}
        </Card>
    );
};
