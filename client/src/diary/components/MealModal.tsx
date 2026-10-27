import {useState} from "react";
import {Badge, Button, Loader, Modal, SegmentedControl, Select, Text, Textarea} from "@consus/react-ui";
import {MealRequest} from "../DiaryModals";
import {EXTRA} from "../diary.interface";
import {useDiaryRange, useRemoveEntry, useSaveEntry} from "../diary.hooks";
import {useDiaryContext} from "../diaryContext.hooks";
import {DiaryContext, historyRange, plannedDishId} from "../diary.logic";
import {useDishes} from "../../dishes/dish.hooks";
import {catOf} from "../../dishes/dish.constants";
import {Dish} from "../../dishes/dish.interface";
import {calc, FOD} from "../../foods/food.utils";
import {nowTime, todayIso} from "../../shared/date.utils";
import {fmt} from "../../shared/format.utils";
import {DraftItem, fromDraft, ItemRows, toDraft} from "../../shared/components/ItemRows";
import {IngredientPicker} from "../../shared/components/IngredientPicker";
import {TotalsBar} from "../../shared/components/TotalsBar";
import {NativeInput} from "../../shared/components/NativeInput";
import {CodeTile} from "../../shared/components/CodeTile";
import {DiaryRange} from "../diary.interface";

interface MealForm {
    occ: string;
    date: string;
    time: string;
    dishId: string | null;
    items: DraftItem[];
    note: string;
}

const dishLabel = (d: Dish) => ({id: d._id, label: `${d.code} · ${d.name} (${catOf(d.occ).name.toLowerCase()})`});

export const MealModal = ({request, onClose}: { request: MealRequest, onClose: () => void }) => {
    const [ctx] = useDiaryContext();
    const [from, to] = historyRange(request.date);
    const [range, rangeLoading] = useDiaryRange(from, to);

    return (
        <Modal open onClose={onClose} size={'lg'} closeOnBackdrop={false}
               title={request.entry ? 'Editar registro' : 'Registrar comida'}
               description={'Elegí la opción que comiste y ajustá lo que haya cambiado.'}>
            {!ctx || rangeLoading
                ? <div className={'flex justify-center p-[var(--consus-space-7)]'}><Loader/></div>
                : <MealForm request={request} onClose={onClose} ctx={ctx} range={range}/>}
        </Modal>
    );
};

const MealForm = ({request, onClose, ctx, range}: { request: MealRequest, onClose: () => void, ctx: DiaryContext, range: DiaryRange }) => {
    const [dishes] = useDishes();
    const save = useSaveEntry();
    const remove = useRemoveEntry();
    const {diet, dish, food} = ctx;

    const planned = (occ: string, date: string) => {
        const meal = diet.meals.find(m => m.key === occ);
        if (!meal) return undefined;
        return dish(plannedDishId(meal, date, range.days.find(d => d.date === date), range.entries));
    };

    const [f, setF] = useState<MealForm>(() => {
        const {entry, date} = request;
        if (entry) return {occ: entry.occ, date: entry.date, time: entry.time, dishId: entry.dishId, items: toDraft(entry.items), note: entry.note};
        const done = range.entries.filter(e => e.date === date).map(e => e.occ);
        const occ = request.occ || (diet.meals.find(m => !done.includes(m.key)) || diet.meals[0])?.key || EXTRA;
        const pd = planned(occ, date);
        const meal = diet.meals.find(m => m.key === occ);
        return {
            occ, date,
            time: date === todayIso() || !meal ? nowTime() : meal.time,
            dishId: pd?._id || null,
            items: pd ? toDraft(pd.items) : [],
            note: '',
        };
    });
    const set = (changes: Partial<MealForm>) => setF(prev => ({...prev, ...changes}));
    const pickDish = (d: Dish) => set({dishId: d._id, items: toDraft(d.items)});

    const isEdit = !!request.entry;
    const meal = diet.meals.find(m => m.key === f.occ);
    const plannedId = meal ? planned(f.occ, f.date)?._id : undefined;
    const current = dish(f.dishId);
    const options = (meal?.options || []).map(id => dish(id)).filter((d): d is Dish => !!d);
    const others = dishes.filter(d => !meal?.options.includes(d._id));
    const items = fromDraft(f.items);
    const totals = calc(items, food);
    const diff = current ? Math.round(totals.kcal - calc(current.items, food).kcal) : 0;
    const fodItems = items.map(i => food(i.foodId)).filter(x => x.fodmap !== 'ok');

    const onOcc = (occ: string) => {
        if (isEdit) return set({occ});
        const pd = occ === EXTRA ? undefined : planned(occ, f.date);
        set({occ, dishId: pd?._id || null, items: pd ? toDraft(pd.items) : []});
    };

    const onSave = async () => {
        await save.mutateAsync({id: request.entry?._id, entry: {date: f.date, time: f.time, occ: f.occ, dishId: f.dishId, items, note: f.note}});
        onClose();
    };
    const onDelete = async () => {
        if (!request.entry) return;
        await remove.mutateAsync(request.entry._id);
        onClose();
    };

    return (
        <div className={'flex flex-col gap-[var(--consus-space-5)]'}>
            <div className={'flex flex-wrap items-end gap-[var(--consus-space-3)]'}>
                <div className={'flex min-w-0 flex-[1_1_100%] flex-col gap-[6px]'}>
                    <Text size={'xs'} weight={'semiBold'}>Comida</Text>
                    <SegmentedControl label={'Comida'} size={'sm'} fullWidth value={f.occ} onChange={onOcc}
                                      options={[...diet.meals.map(m => ({value: m.key, label: m.name})), {value: EXTRA, label: 'Fuera del plan'}]}/>
                </div>
                <NativeInput type={'date'} label={'Fecha'} height={36} value={f.date} onChange={date => set({date})}/>
                <NativeInput type={'time'} label={'Hora'} height={36} value={f.time} onChange={time => set({time})}/>
            </div>
            {f.occ === EXTRA && (
                <Text size={'sm'} color={'muted'}>Picoteo o algo fuera de tus comidas. Rompe el intervalo entre comidas.</Text>
            )}

            <div className={'flex flex-col gap-[var(--consus-space-2)]'}>
                <Text size={'sm'} weight={'bold'}>1 · ¿Qué opción comiste?</Text>
                {options.length > 0 && (
                    <div className={'grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-[var(--consus-space-3)]'}>
                        {options.map(d => {
                            const selected = d._id === f.dishId;
                            const c = calc(d.items, food);
                            return (
                                <button key={d._id} type={'button'} onClick={() => pickDish(d)} aria-pressed={selected}
                                        className={'flex cursor-pointer flex-col overflow-hidden rounded-[var(--consus-radius-lg)] text-left hover:border-brand-line'}
                                        style={{border: selected ? '2px solid var(--consus-border-brand)' : '1px solid var(--consus-border-default)', background: selected ? 'var(--consus-bg-brand-soft)' : 'var(--consus-bg-surface)'}}>
                                    <CodeTile code={d.code} photo={d.photo} intent={catOf(d.occ).intent} fontSize={28}
                                              className={'relative h-[116px] w-full rounded-none'}>
                                        {d._id === plannedId && (
                                            <div className={'absolute top-[8px] left-[8px]'}>
                                                <Badge intent={'brand'} variant={'solid'} size={'xs'}>Del plan de hoy</Badge>
                                            </div>
                                        )}
                                    </CodeTile>
                                    <div className={'flex flex-col gap-[2px] p-[var(--consus-space-3)]'}>
                                        <Text size={'sm'} weight={'bold'} leading={'tight'}>{d.name}</Text>
                                        <Text size={'xxs'} color={'subtle'}>{d.code} · {fmt(c.kcal)} kcal · {fmt(c.p)} g P</Text>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}
                <div className={'flex flex-wrap items-center gap-[var(--consus-space-3)]'}>
                    <div className={'min-w-0 flex-[1_1_260px]'}>
                        <Select size={'sm'} items={others.map(dishLabel)} render={'label'} aria-label={'Plato de otra comida'}
                                placeholder={'Usar un plato de otra comida…'}
                                selected={current && !meal?.options.includes(current._id) ? dishLabel(current) : null}
                                onChange={(it: { id: string }) => {
                                    const d = dish(it.id);
                                    if (d) pickDish(d);
                                }}/>
                    </div>
                    <Button size={'sm'} intent={'neutral'} variant={!f.dishId ? 'solid' : 'outline'} onClick={() => set({dishId: null})}>Armar a mano</Button>
                </div>
            </div>

            <div className={'flex flex-col gap-[var(--consus-space-2)]'}>
                <Text size={'sm'} weight={'bold'}>2 · Ajustá cantidades si hace falta</Text>
                <ItemRows items={f.items} onChange={next => set({items: next})} food={food} base={current?.items}/>
                {f.items.length === 0 && <Text size={'sm'} color={'subtle'}>Elegí una opción arriba o agregá ingredientes.</Text>}
                <IngredientPicker onAdd={(foodId, qty) => setF(prev => ({...prev, items: [...prev.items, {foodId, qty: String(qty)}]}))}/>
            </div>

            {fodItems.length > 0 && (
                <div className={'rounded-[var(--consus-radius-md)] border border-warning-line bg-warning-soft px-[var(--consus-space-4)] py-[var(--consus-space-3)]'}>
                    <Text size={'sm'}>
                        Ojo con el FODMAP: {fodItems.map(x => `${x.name} (${FOD[x.fodmap].label.toLowerCase()})`).join(', ')}. Si te cae mal, anotalo como evento de digestión.
                    </Text>
                </div>
            )}
            <TotalsBar totals={totals}>
                {current && Math.abs(diff) >= 30 && (
                    <Badge intent={'warning'} variant={'soft'} size={'sm'} className={'ml-auto'}>{(diff > 0 ? '+' : '') + fmt(diff)} kcal vs. receta</Badge>
                )}
            </TotalsBar>
            <Textarea label={'Observación de la comida'} value={f.note} onChange={note => set({note})} rows={3}
                      placeholder={'Cómo te cayó, hambre, saciedad, dónde comiste…'}/>
            <div className={'flex flex-wrap justify-end gap-[var(--consus-space-2)]'}>
                {isEdit && <Button variant={'ghost'} intent={'danger'} className={'mr-auto'} loading={remove.isPending} onClick={onDelete}>Eliminar registro</Button>}
                <Button variant={'outline'} intent={'neutral'} onClick={onClose}>Cancelar</Button>
                <Button intent={'brand'} loading={save.isPending} disabled={f.items.length === 0} onClick={onSave}>Guardar</Button>
            </div>
        </div>
    );
};
