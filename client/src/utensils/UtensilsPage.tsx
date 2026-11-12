import {useState} from "react";
import {Badge, Button, Card, EmptyState, fontAwesomeToIcon, Icon, Input, Loader, Select, Text} from "@consus/react-ui";
import {faKitchenSet} from "@fortawesome/free-solid-svg-icons";
import {useUtensils} from "./utensil.hooks";
import {Utensil} from "./utensil.interface";
import {grams, typeOf} from "./utensil.constants";
import {UtensilDrawer} from "./components/UtensilDrawer";
import {num} from "../shared/format.utils";
import {photoStyle} from "../shared/intent.utils";
import {PageHeader} from "../shared/components/PageHeader";

/* Pesás la olla con la comida adentro y te dice cuánta comida hay. */
const TareCalculator = ({utensils}: { utensils: Utensil[] }) => {
    const [pickedId, setPickedId] = useState<string | null>(null);
    const [gross, setGross] = useState('');
    const current = utensils.find(u => u._id === pickedId) || null;
    const net = current && gross.trim() ? num(gross) - current.weight : null;
    return (
        <Card padding={'lg'} elevation={1} radius={'lg'}>
            <div className={'flex flex-col gap-[var(--consus-space-3)]'}>
                <div className={'flex flex-col gap-[2px]'}>
                    <Text size={'md'} weight={'bold'}>Calcular peso neto</Text>
                    <Text size={'xs'} color={'muted'}>Elegí el recipiente, pesalo con la comida adentro y se descuenta su peso.</Text>
                </div>
                <div className={'flex flex-wrap items-end gap-[var(--consus-space-3)]'}>
                    <div className={'flex min-w-[220px] flex-1 flex-col gap-[6px]'}>
                        <Text size={'xs'} weight={'semiBold'}>Recipiente</Text>
                        <Select aria-label={'Recipiente'} items={utensils} placeholder={'Elegí un utensilio…'}
                                render={(u: Utensil) => `${u.name} · ${grams(u.weight)}`}
                                selected={current} onChange={u => setPickedId(u._id)}/>
                    </div>
                    <div className={'w-[180px]'}>
                        <Input label={'Peso total (g)'} type={'number'} value={gross} placeholder={'Ej.: 1430'} onTextChange={setGross}/>
                    </div>
                    <div className={'flex min-w-[160px] flex-col gap-[2px] rounded-[var(--consus-radius-md)] bg-brand-soft px-[var(--consus-space-4)] py-[var(--consus-space-2)]'}>
                        <Text size={'xxs'} weight={'bold'} intent={'brand'} uppercase>Comida</Text>
                        <Text size={'lg'} weight={'bold'}>{net == null ? '—' : grams(net)}</Text>
                    </div>
                </div>
                {net != null && net < 0 && (
                    <Text size={'xxs'} intent={'danger'}>El total es menor que el peso del recipiente: revisá el número o el utensilio elegido.</Text>
                )}
            </div>
        </Card>
    );
};

export const UtensilsPage = () => {
    const [utensils, isLoading] = useUtensils();
    /* `null` cerrado, `'new'` alta, un utensilio para editar. */
    const [editing, setEditing] = useState<Utensil | 'new' | null>(null);

    return (
        <section className={'flex flex-col gap-[var(--consus-space-6)]'}>
            <PageHeader eyebrow={'Utensilios'} title={'Lo que pesan tus recipientes'}
                        description={utensils.length
                            ? `${utensils.length} ${utensils.length === 1 ? 'utensilio guardado' : 'utensilios guardados'} · su peso se descuenta al pesar la comida adentro`
                            : 'Ollas, tuppers, tazas y cucharas con su peso vacío'}
                        actions={utensils.length > 0 && <Button intent={'brand'} onClick={() => setEditing('new')}>Nuevo utensilio</Button>}/>
            {isLoading ? <Loader center/> : <>
                {utensils.length > 0 && <TareCalculator utensils={utensils}/>}
                {utensils.length === 0 && (
                    <EmptyState
                        icon={<Icon icon={fontAwesomeToIcon(faKitchenSet)} width={28} height={28} intent={'brand'}/>}
                        title={'Cargá tus utensilios'}
                        description={'Pesá vacíos tus ollas, tuppers, tazas y cucharas. Después, al pesar la comida adentro, '
                            + 'se descuenta lo que pesa el recipiente y sabés cuánta comida hay.'}
                        action={<Button intent={'brand'} onClick={() => setEditing('new')}>Agregar el primero</Button>}
                        minHeight={360}
                    />
                )}
                <div className={'grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-[var(--consus-space-4)]'}>
                    {utensils.map(u => (
                        <button key={u._id} type={'button'} onClick={() => setEditing(u)} className={'flex cursor-pointer text-left'}>
                            <Card padding={'none'} elevation={1} radius={'lg'} clip interactive className={'w-full'}>
                                {u.photo && <div aria-hidden className={'h-[132px] w-full bg-surface-sunken'} style={photoStyle(u.photo)}/>}
                                <div className={'flex flex-col gap-[var(--consus-space-2)] p-[var(--consus-space-4)]'}>
                                    <div><Badge intent={'neutral'} size={'xs'}>{typeOf(u.type).name}</Badge></div>
                                    <Text size={'md'} weight={'bold'} leading={'tight'}>{u.name}</Text>
                                    <Text size={'lg'} weight={'bold'} intent={'brand'}>{grams(u.weight)}</Text>
                                    {u.detail && <Text size={'xs'} color={'muted'} lines={2}>{u.detail}</Text>}
                                </div>
                            </Card>
                        </button>
                    ))}
                </div>
            </>}
            {editing && (
                <UtensilDrawer key={editing === 'new' ? 'new' : editing._id}
                               utensil={editing === 'new' ? null : editing}
                               onClose={() => setEditing(null)}/>
            )}
        </section>
    );
};
