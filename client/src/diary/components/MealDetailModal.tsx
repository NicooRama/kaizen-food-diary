import {Badge, Button, Heading, Modal, Text} from "@consus/react-ui";
import {DietMeal} from "../../diets/diet.interface";
import {Dish} from "../../dishes/dish.interface";
import {Item} from "../../foods/food.interface";
import {Entry} from "../diary.interface";
import {DiaryContext, MealStatus} from "../diary.logic";
import {calc, FOD, unitTxt} from "../../foods/food.utils";
import {decimal, fmt} from "../../shared/format.utils";
import {CodeTile} from "../../shared/components/CodeTile";
import {TotalsBar} from "../../shared/components/TotalsBar";

interface Props {
    meal: DietMeal;
    label: string;
    entry?: Entry;
    status: MealStatus;
    /** El plato que se muestra: el registrado o el que sugiere el plan. */
    shown?: Dish;
    items: Item[];
    ctx: DiaryContext;
    onRegister: () => void;
    onClose: () => void;
}

/**
 * El detalle de una comida del timeline: la foto grande, cada ingrediente con su
 * cantidad y lo que aporta, y los totales. Registrada, también la diferencia con
 * la receta y la nota.
 */
export const MealDetailModal = ({meal, label, entry, status, shown, items, ctx, onRegister, onClose}: Props) => {
    const {food} = ctx;
    const tot = calc(items, food);
    const diff = entry && shown ? Math.round(tot.kcal - calc(shown.items, food).kcal) : 0;

    return (
        <Modal open onClose={onClose} title={label} size={'md'}>
            <div className={'flex flex-col gap-[var(--consus-space-5)]'}>
                <CodeTile code={shown ? shown.code : '—'} photo={shown?.photo} intent={meal.intent} fontSize={56}
                          className={'h-[220px] w-full rounded-[var(--consus-radius-lg)]'}/>
                <div className={'flex flex-col gap-[var(--consus-space-1)]'}>
                    <div className={'flex flex-wrap items-start justify-between gap-[var(--consus-space-3)]'}>
                        <Heading level={3} size={'lg'} leading={'tight'}>{shown ? shown.name : entry ? 'Armada a mano' : 'Sin opciones en la dieta'}</Heading>
                        <Badge intent={status.intent} variant={'soft'} size={'sm'} dot>{status.status}</Badge>
                    </div>
                    <Text size={'xs'} color={'subtle'}>
                        {entry ? `Registrado ${entry.time} · plan ${meal.time}` : `Plan ${meal.time} · objetivo ~${meal.target} kcal`}
                    </Text>
                </div>

                <TotalsBar totals={tot}>
                    {!!entry && !!shown && Math.abs(diff) >= 30 && (
                        <Text size={'sm'} intent={'warning'} weight={'semiBold'} className={'ml-auto'}>{(diff > 0 ? '+' : '') + fmt(diff)} kcal vs. receta</Text>
                    )}
                </TotalsBar>

                <div className={'flex flex-col gap-[var(--consus-space-2)]'}>
                    <Text size={'sm'} weight={'bold'}>Ingredientes</Text>
                    {!items.length && <Text size={'xs'} color={'subtle'}>Sin ingredientes.</Text>}
                    {items.map((it, i) => {
                        const f = food(it.foodId);
                        const c = calc([it], food);
                        return (
                            <div key={it.foodId + i} className={'flex items-center gap-[var(--consus-space-3)] border-b border-line-muted pb-[var(--consus-space-2)] last:border-b-0'}>
                                <CodeTile code={f.name.slice(0, 1).toUpperCase()} photo={f.photo} intent={meal.intent} size={40}/>
                                <div className={'flex min-w-0 flex-1 flex-col'}>
                                    <div className={'flex flex-wrap items-center gap-[var(--consus-space-2)]'}>
                                        <Text size={'sm'} weight={'semiBold'} truncate>{f.name}</Text>
                                        {f.fodmap !== 'ok' && <Badge intent={FOD[f.fodmap].intent} variant={'soft'} size={'sm'}>FODMAP: {FOD[f.fodmap].label.toLowerCase()}</Badge>}
                                    </div>
                                    <Text size={'xxs'} color={'subtle'}>P {decimal(c.p)} · C {decimal(c.c)} · G {decimal(c.g)} g</Text>
                                </div>
                                <div className={'flex flex-col items-end'}>
                                    <Text size={'sm'} weight={'semiBold'}>{decimal(it.qty)} {unitTxt(f, it.qty)}</Text>
                                    <Text size={'xxs'} color={'subtle'}>{fmt(c.kcal)} kcal</Text>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {entry?.note && (
                    <div className={'rounded-[var(--consus-radius-md)] bg-surface-sunken px-[var(--consus-space-3)] py-[var(--consus-space-2)]'}>
                        <Text size={'xs'} color={'muted'}>{entry.note}</Text>
                    </div>
                )}

                <div className={'flex flex-wrap justify-end gap-[var(--consus-space-2)]'}>
                    <Button variant={'outline'} intent={'neutral'} onClick={onClose}>Cerrar</Button>
                    <Button intent={'brand'} onClick={() => {
                        onClose();
                        onRegister();
                    }}>{entry ? 'Editar registro' : 'Lo comí'}</Button>
                </div>
            </div>
        </Modal>
    );
};
