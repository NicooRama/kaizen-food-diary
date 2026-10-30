import {useMemo, useState} from "react";
import {useNavigate} from "react-router-dom";
import type {ColumnDef} from "@tanstack/react-table";
import {Avatar, Badge, Button, Card, ChipGroup, Modal, SegmentedControl, Table, TableToolbar, Text, ToggleChip, useDataTable} from "@consus/react-ui";
import {StoragePlace, Vegetable} from "./vegetable.interface";
import {DURATION_OPTIONS, DurationFilter, matchesDuration, STORAGE_PLACES} from "./vegetable.constants";
import {useRemoveVegetable, useVegetables} from "./vegetable.hooks";
import {VegetableDrawer} from "./components/VegetableDrawer";
import {PageHeader} from "../shared/components/PageHeader";
import {useProfile} from "../profile/profile.hooks";

const grams = (n: number) => `${n} g`;

/* `editing`: `null` es una verdura nueva; `undefined`, el drawer cerrado. */
type Editing = Vegetable | null | undefined;

/* La guía de verduras: pesos por unidad para pasar de "una papa" a gramos, y
   dónde y cuánto se guarda cada una. Viene de la base y es igual para todos. */
export const VegetablesPage = () => {
    const [vegetables, isLoading] = useVegetables();
    const navigate = useNavigate();
    /* Solo un administrador cambia la guía: al resto no se le muestran las acciones. */
    const [{isAdmin}] = useProfile();
    const removeVegetable = useRemoveVegetable();
    const [places, setPlaces] = useState<StoragePlace[]>([]);
    const [duration, setDuration] = useState<DurationFilter>('all');
    const [editing, setEditing] = useState<Editing>(undefined);
    const [removing, setRemoving] = useState<Vegetable | null>(null);

    const togglePlace = (p: StoragePlace) =>
        setPlaces(cur => cur.includes(p) ? cur.filter(x => x !== p) : [...cur, p]);

    /* Sin lugares elegidos se muestran todas; con alguno, las que se guardan ahí. */
    const data = useMemo(() => vegetables.filter(v =>
        (!places.length || v.places.some(p => places.includes(p))) && matchesDuration(v, duration)), [vegetables, places, duration]);

    const columns = useMemo((): ColumnDef<Vegetable>[] => [
        {
            accessorKey: 'name', header: 'Verdura', meta: {width: '230px'},
            cell: ({row}) => (
                <div className={'flex items-center gap-[var(--consus-space-3)]'}>
                    <Avatar name={row.original.name} src={row.original.photo || undefined} size={'md'}/>
                    <Text size={'sm'} weight={'semiBold'}>{row.original.name}</Text>
                </div>
            ),
        },
        {accessorKey: 'avg', header: 'Promedio', meta: {align: 'right', width: '100px'}, cell: ({row}) => grams(row.original.avg)},
        {accessorKey: 'large', header: 'Grande', meta: {align: 'right', width: '90px'}, cell: ({row}) => grams(row.original.large)},
        {accessorKey: 'small', header: 'Chico', meta: {align: 'right', width: '90px'}, cell: ({row}) => grams(row.original.small)},
        {
            accessorKey: 'method', header: 'Método de conservación', enableSorting: false,
            cell: ({row}) => (
                <div className={'flex flex-col gap-[var(--consus-space-1)]'}>
                    <div className={'flex flex-wrap gap-[var(--consus-space-1)]'}>
                        {row.original.places.map(p => (
                            <Badge key={p} intent={p === 'heladera' ? 'info' : 'warning'} variant={'soft'} size={'xs'}>
                                {STORAGE_PLACES.find(s => s.value === p)?.label}
                            </Badge>
                        ))}
                    </div>
                    <Text size={'xs'} color={'muted'}>{row.original.method}</Text>
                </div>
            ),
        },
        {
            accessorKey: 'maxDays', header: 'Tiempo máximo', meta: {width: '200px'},
            cell: ({row}) => <Text size={'sm'}>{row.original.maxTime}</Text>,
        },
        ...(!isAdmin ? [] : [{
            id: 'actions', header: '', enableSorting: false, meta: {align: 'right', width: '150px'},
            cell: ({row}) => (
                /* Los botones viven dentro de la fila: sin esto, el click (o Enter) también abriría el detalle. */
                <div className={'flex justify-end gap-[var(--consus-space-1)]'} onClick={e => e.stopPropagation()} onKeyDown={e => e.stopPropagation()}>
                    <Button size={'sm'} variant={'ghost'} intent={'neutral'} onClick={() => setEditing(row.original)}>Editar</Button>
                    <Button size={'sm'} variant={'ghost'} intent={'danger'} onClick={() => setRemoving(row.original)}>Quitar</Button>
                </div>
            ),
        } as ColumnDef<Vegetable>]),
    ], [isAdmin]);

    const table = useDataTable({data, columns, paginated: false, initialSorting: [{id: 'name', desc: false}]});

    const confirmRemove = () => {
        if (!removing) return;
        removeVegetable.mutate(removing._id, {onSettled: () => setRemoving(null)});
    };

    return (
        <section className={'flex flex-col gap-[var(--consus-space-6)]'}>
            <PageHeader eyebrow={'Información'} title={'Verduras'}
                        description={'Cuánto pesa cada verdura por unidad y cómo conservarla. Pesos de referencia, crudas y con cáscara.'}
                        actions={isAdmin && <Button intent={'brand'} onClick={() => setEditing(null)}>Nueva verdura</Button>}/>

            <Card padding={'md'} elevation={1} radius={'lg'}>
                <div className={'flex flex-wrap items-start gap-[var(--consus-space-5)]'}>
                    <div className={'flex flex-col gap-[6px]'}>
                        <Text size={'xs'} weight={'semiBold'}>Dónde se guarda</Text>
                        <ChipGroup label={'Filtrar por lugar de conservación'} scrollOnMobile>
                            {STORAGE_PLACES.map(p => (
                                <ToggleChip key={p.value} label={p.label} selected={places.includes(p.value)}
                                            count={vegetables.filter(v => v.places.includes(p.value)).length}
                                            onClick={() => togglePlace(p.value)}/>
                            ))}
                        </ChipGroup>
                    </div>
                    <div className={'flex flex-col gap-[6px]'}>
                        <Text size={'xs'} weight={'semiBold'}>Cuánto dura</Text>
                        <SegmentedControl label={'Filtrar por tiempo de conservación'} size={'sm'} options={DURATION_OPTIONS}
                                          value={duration} onChange={setDuration}/>
                    </div>
                </div>
            </Card>

            <Card padding={'none'} elevation={1} radius={'lg'} clip>
                <div className={'px-[var(--consus-space-5)] py-[var(--consus-space-3)]'}>
                    <TableToolbar table={table} placeholder={'Buscar verdura…'}
                                  resultsLabel={filtered => `${filtered} de ${vegetables.length} verduras`}/>
                </div>
                <div className={'overflow-x-auto'}>
                    <div className={'min-w-[960px]'}>
                        <Table table={table} isLoading={isLoading} emptyMessage={'Ninguna verdura coincide con los filtros.'}
                               onRowClick={v => navigate(`/informacion/verduras/${v._id}`)}/>
                    </div>
                </div>
            </Card>

            {editing !== undefined && <VegetableDrawer key={editing?._id || 'new'} vegetable={editing} onClose={() => setEditing(undefined)}/>}
            <Modal open={!!removing} onClose={() => setRemoving(null)} size={'sm'} title={'Quitar verdura'}
                   description={removing && `«${removing.name}» se borra de la guía para todos. No se puede deshacer.`}
                   footer={<div className={'flex justify-end gap-[var(--consus-space-2)]'}>
                       <Button variant={'outline'} intent={'neutral'} onClick={() => setRemoving(null)}>Cancelar</Button>
                       <Button intent={'danger'} loading={removeVegetable.isPending} onClick={confirmRemove}>Quitar</Button>
                   </div>}/>
        </section>
    );
};
