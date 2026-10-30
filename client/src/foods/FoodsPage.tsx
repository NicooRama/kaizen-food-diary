import {useState} from "react";
import {Avatar, Badge, Button, Card, Loader, SearchField, SegmentedControl, Text, Textarea} from "@consus/react-ui";
import {useCreateFoods, useFoods, useRemoveFood} from "./food.hooks";
import {Fodmap, Food, FoodUnit} from "./food.interface";
import {FOD, isIncomplete, missingWeight, parseQuick, perLabel, QuickFood, UNIT_OPTIONS} from "./food.utils";
import {FoodDrawer} from "./components/FoodDrawer";
import {decimal, fmt, norm} from "../shared/format.utils";
import {PageHeader} from "../shared/components/PageHeader";
import {fullWidthSearch} from "../shared/intent.utils";

type FodFilter = 'all' | Fodmap;

export const FoodsPage = () => {
    const [foods, isLoading] = useFoods();
    const createFoods = useCreateFoods();
    const removeFood = useRemoveFood();
    const [fodFilter, setFodFilter] = useState<FodFilter>('all');
    const [mode, setMode] = useState<'single' | 'bulk'>('single');
    const [q, setQ] = useState('');
    const [bulk, setBulk] = useState('');
    const [unit, setUnit] = useState<FoodUnit>('g');
    const [editing, setEditing] = useState<Partial<Food> | null>(null);

    const parsed = parseQuick(q, unit);
    const exists = parsed.name ? foods.find(f => norm(f.name) === norm(parsed.name)) : undefined;
    const filterByName = mode === 'single' && !!parsed.name;

    /* Las líneas pegadas, sin las que ya existen ni las repetidas en la misma lista. */
    const seen = new Set(foods.map(f => norm(f.name)));
    const bulkLines = bulk.split('\n').map(l => l.trim()).filter(Boolean).map(l => parseQuick(l, unit)).filter(p => p.name);
    const bulkNew = bulkLines.filter(p => {
        const k = norm(p.name);
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
    });

    const shown = foods.filter(f => (!filterByName || norm(f.name).includes(norm(parsed.name)))
        && (fodFilter === 'all' || (f.fodmap || 'ok') === fodFilter));

    const toNewFood = (p: QuickFood): Partial<Food> => ({...p, fodmap: 'ok', photo: null});
    const preview = !parsed.name
        ? 'Opcional: «Nombre: kcal proteína carbos grasas». Ej.: «Queso reggianito: 390 33 0 28» o «Mandarina: 47 0,7 12 0,3 u».'
        : exists
            ? `Ya tenés «${exists.name}» en tu despensa.`
            : `Enter abre «${parsed.name}» para completar foto y valores · `
            + (isIncomplete(parsed) ? 'sin valores por ahora' : `${fmt(parsed.kcal)} kcal, P ${decimal(parsed.p)} · C ${decimal(parsed.c)} · G ${decimal(parsed.g)} g`)
            + ' ' + perLabel({unit: parsed.unit}) + '.';

    return (
        <section className={'flex flex-col gap-[var(--consus-space-6)]'}>
            <PageHeader eyebrow={'Ingredientes'} title={'Tu despensa'}
                        actions={<SegmentedControl label={'Filtrar por FODMAP'} variant={'pill'} value={fodFilter} onChange={setFodFilter}
                                                   options={[{value: 'all', label: 'Todos'}, {value: 'ok', label: 'Aptos'}, {value: 'limitar', label: 'Limitar'}, {value: 'evitar', label: 'Evitar'}]}/>}/>

            <Card padding={'md'} elevation={1} radius={'lg'}>
                <div className={'flex flex-col gap-[var(--consus-space-4)]'}>
                    <div className={'flex flex-wrap items-start justify-between gap-[var(--consus-space-3)]'}>
                        <div className={'flex flex-col gap-[2px]'}>
                            <Text size={'md'} weight={'semiBold'}>Agregar ingredientes rápido</Text>
                            <Text size={'xs'} color={'subtle'}>Crealos en segundos; la foto y los valores los completás cuando quieras.</Text>
                        </div>
                        <div className={'flex flex-wrap items-center gap-[var(--consus-space-2)]'}>
                            <SegmentedControl label={'Modo de carga'} size={'sm'} value={mode} onChange={setMode}
                                              options={[{value: 'single', label: 'Uno por uno'}, {value: 'bulk', label: 'Pegar lista'}]}/>
                            <Button size={'sm'} intent={'brand'} variant={'outline'}
                                    onClick={() => setEditing({name: parsed.name, unit, kcal: 0, p: 0, c: 0, g: 0, fodmap: 'ok'})}>Nuevo con todos los datos</Button>
                        </div>
                    </div>
                    {mode === 'single' ? (
                        <>
                            <div className={'flex flex-wrap items-end gap-[var(--consus-space-3)]'}>
                                <div className={'min-w-0 flex-[1_1_320px]'}>
                                    <SearchField value={q} onChange={setQ} submitLabel={'Agregar'} placeholder={'Nombre del ingrediente…'}
                                                 aria-label={'Nuevo ingrediente'} className={fullWidthSearch}
                                                 onSubmit={() => {
                                                     if (!parsed.name || exists) return;
                                                     setEditing(toNewFood(parsed));
                                                     setQ('');
                                                 }}/>
                                </div>
                                <div className={'flex flex-col gap-[6px]'}>
                                    <Text size={'xs'} weight={'semiBold'}>Se mide en</Text>
                                    <SegmentedControl label={'Unidad'} size={'sm'} options={UNIT_OPTIONS} value={unit} onChange={setUnit}/>
                                </div>
                            </div>
                            <Text size={'xs'} color={'muted'}>{preview}</Text>
                        </>
                    ) : (
                        <>
                            <Textarea label={'Un ingrediente por línea'} value={bulk} onChange={setBulk} rows={5}
                                      placeholder={'Queso cremoso: 300 20 2 24 — uno por línea'}/>
                            <div className={'flex flex-wrap items-center justify-between gap-[var(--consus-space-3)]'}>
                                <Text size={'xs'} color={'muted'}>
                                    {bulkNew.length
                                        ? `${bulkNew.length} ingredientes nuevos` + (bulkLines.length - bulkNew.length ? ` · ${bulkLines.length - bulkNew.length} ya existen` : '')
                                        : 'Un ingrediente por línea. Los valores son opcionales.'}
                                </Text>
                                <div className={'flex flex-wrap items-center gap-[var(--consus-space-3)]'}>
                                    <SegmentedControl label={'Unidad'} size={'sm'} options={UNIT_OPTIONS} value={unit} onChange={setUnit}/>
                                    <Button intent={'brand'} loading={createFoods.isPending} disabled={!bulkNew.length}
                                            onClick={() => createFoods.mutate(bulkNew, {onSuccess: () => setBulk('')})}>Agregar todos</Button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </Card>

            <Card padding={'none'} elevation={1} radius={'lg'} clip>
                <div className={'bg-surface-sunken px-[var(--consus-space-5)] py-[var(--consus-space-3)]'}>
                    <Text size={'xs'} weight={'semiBold'} color={'subtle'}>
                        {shown.length} de {foods.length} ingredientes · {foods.filter(f => f.photo).length} con foto
                    </Text>
                </div>
                {isLoading ? <div className={'p-[var(--consus-space-6)]'}><Loader center/></div> : (
                    <div className={'overflow-x-auto'}>
                        <div className={'min-w-[700px]'}>
                            {shown.map(f => {
                                const fz = FOD[f.fodmap || 'ok'];
                                const incomplete = isIncomplete(f);
                                return (
                                    <div key={f._id} className={'grid grid-cols-[40px_minmax(200px,2fr)_minmax(90px,1fr)_minmax(80px,1fr)_minmax(140px,1.5fr)_auto] items-center gap-[var(--consus-space-3)] border-t border-line-muted px-[var(--consus-space-5)] py-[var(--consus-space-3)]'}>
                                        <button type={'button'} title={'Editar foto y datos'} className={'flex cursor-pointer'} onClick={() => setEditing(f)}>
                                            <Avatar name={f.name} src={f.photo || undefined} size={'md'}
                                                    intent={f.fodmap === 'evitar' ? 'danger' : f.fodmap === 'limitar' ? 'warning' : 'brand'}/>
                                        </button>
                                        <div className={'flex flex-wrap items-center gap-[var(--consus-space-2)]'}>
                                            <Text size={'sm'} weight={'semiBold'}>{f.name}</Text>
                                            {f.fodmap !== 'ok' && <Badge intent={fz.intent} variant={'soft'} size={'xs'}>{fz.label} FODMAP</Badge>}
                                            {(incomplete || missingWeight(f)) && <Badge intent={'warning'} variant={'outline'} size={'xs'}>Faltan datos</Badge>}
                                        </div>
                                        <Text size={'xs'} color={'subtle'}>{perLabel(f)}</Text>
                                        <Text size={'sm'}>{incomplete ? '—' : fmt(f.kcal) + ' kcal'}</Text>
                                        <Text size={'xs'} color={'muted'}>{incomplete ? 'Completá los valores' : `P ${decimal(f.p)} · C ${decimal(f.c)} · G ${decimal(f.g)} g`}</Text>
                                        <div className={'flex gap-[var(--consus-space-1)]'}>
                                            <Button size={'sm'} variant={'ghost'} intent={'neutral'} onClick={() => setEditing(f)}>Editar</Button>
                                            <Button size={'sm'} variant={'ghost'} intent={'danger'} onClick={() => removeFood.mutate(f._id)}>Quitar</Button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </Card>
            {editing && <FoodDrawer key={editing._id || 'new'} food={editing} onClose={() => setEditing(null)}/>}
        </section>
    );
};
