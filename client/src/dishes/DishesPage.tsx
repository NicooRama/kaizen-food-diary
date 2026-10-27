import {useState} from "react";
import {Badge, Button, Card, Loader, SegmentedControl, Text} from "@consus/react-ui";
import {useDishes} from "./dish.hooks";
import {Dish} from "./dish.interface";
import {catOf, DISH_CATS} from "./dish.constants";
import {DishDrawer} from "./components/DishDrawer";
import {useDiets} from "../diets/diet.hooks";
import {useFoodLookup} from "../foods/food.hooks";
import {calc, ingredientsLine} from "../foods/food.utils";
import {fmt} from "../shared/format.utils";
import {PageHeader} from "../shared/components/PageHeader";
import {CodeTile} from "../shared/components/CodeTile";

type Filter = 'all' | Dish['occ'];

export const DishesPage = () => {
    const [dishes, isLoading] = useDishes();
    const [diets] = useDiets();
    const food = useFoodLookup();
    const [filter, setFilter] = useState<Filter>('all');
    /* `null` cerrado, `'new'` alta, un plato para editar. */
    const [editing, setEditing] = useState<Dish | 'new' | null>(null);

    const inDiets: Record<string, string[]> = {};
    diets.forEach(dt => dt.meals.forEach(m => m.options.forEach(id => {
        inDiets[id] = inDiets[id] || [];
        if (!inDiets[id].includes(dt.name)) inDiets[id].push(dt.name);
    })));
    const shown = dishes.filter(d => filter === 'all' || d.occ === filter);

    return (
        <section className={'flex flex-col gap-[var(--consus-space-6)]'}>
            <PageHeader eyebrow={'Platos'} title={'Tus opciones por comida'}
                        description={`${dishes.length} platos guardados · las opciones de cada comida son intercambiables entre sí`}
                        actions={<>
                            <SegmentedControl label={'Filtrar por comida'} variant={'pill'} value={filter} onChange={setFilter}
                                              options={[{value: 'all', label: 'Todos'}, ...DISH_CATS.map(o => ({value: o.id, label: o.name}))]}/>
                            <Button intent={'brand'} onClick={() => setEditing('new')}>Nuevo plato</Button>
                        </>}/>
            {isLoading ? <Loader center/> : (
                <div className={'grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-[var(--consus-space-5)]'}>
                    {shown.map(d => {
                        const o = catOf(d.occ);
                        const c = calc(d.items, food);
                        return (
                            <button key={d._id} type={'button'} onClick={() => setEditing(d)} className={'flex cursor-pointer text-left'}>
                                <Card padding={'none'} elevation={1} radius={'lg'} clip interactive className={'w-full'}>
                                    <CodeTile code={d.code} photo={d.photo} intent={o.intent} fontSize={44}
                                              className={'relative h-[132px] w-full rounded-none'}>
                                        <div className={'absolute top-[12px] left-[12px]'}>
                                            <Badge intent={o.intent} variant={'solid'} size={'xs'}>{o.name}</Badge>
                                        </div>
                                    </CodeTile>
                                    <div className={'flex flex-col gap-[var(--consus-space-2)] p-[var(--consus-space-4)]'}>
                                        <Text size={'md'} weight={'bold'} leading={'tight'}>{d.name}</Text>
                                        <Text size={'xs'} color={'muted'} lines={3}>{ingredientsLine(d.items, food) || 'Sin ingredientes'}</Text>
                                        <div className={'grid grid-cols-4 gap-[var(--consus-space-2)] border-t border-line-muted pt-[var(--consus-space-3)]'}>
                                            {[{v: fmt(c.kcal), l: 'kcal'}, {v: fmt(c.p), l: 'prot.'}, {v: fmt(c.c), l: 'carbos'}, {v: fmt(c.g), l: 'grasas'}].map(st => (
                                                <div key={st.l} className={'flex flex-col'}>
                                                    <Text size={'sm'} weight={'bold'}>{st.v}</Text>
                                                    <Text size={'xxs'} color={'subtle'}>{st.l}</Text>
                                                </div>
                                            ))}
                                        </div>
                                        <Text size={'xxs'} color={'subtle'}>{inDiets[d._id] ? 'En: ' + inDiets[d._id].join(', ') : 'No está en ninguna dieta'}</Text>
                                    </div>
                                </Card>
                            </button>
                        );
                    })}
                    {shown.length === 0 && <Text size={'sm'} color={'muted'}>No hay platos acá todavía. Creá uno con «Nuevo plato».</Text>}
                </div>
            )}
            {editing && (
                <DishDrawer key={editing === 'new' ? 'new' : editing._id}
                            dish={editing === 'new' ? null : editing}
                            defaultOcc={filter === 'all' ? 'des' : filter}
                            nextCode={'N' + (dishes.length + 1)}
                            onClose={() => setEditing(null)}/>
            )}
        </section>
    );
};
