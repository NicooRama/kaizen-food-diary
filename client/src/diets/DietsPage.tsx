import {useState} from "react";
import {Badge, Button, Loader, Text} from "@consus/react-ui";
import {useActiveDiet, useCreateDiet, useDiets} from "./diet.hooks";
import {Diet} from "./diet.interface";
import {toDietPayload} from "./diet.service";
import {DietEditor} from "./components/DietEditor";
import {useSaveProfile} from "../profile/profile.hooks";
import {DISH_CATS} from "../dishes/dish.constants";
import {PageHeader} from "../shared/components/PageHeader";
import {decimal, fmt} from "../shared/format.utils";

export const DietsPage = () => {
    const [diets, isLoading] = useDiets();
    const [active] = useActiveDiet();
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const createDiet = useCreateDiet();
    const activate = useSaveProfile('Dieta activa cambiada');

    const selected = diets.find(d => d._id === selectedId) || active;

    const onNew = async () => {
        const created = await createDiet.mutateAsync({
            name: 'Nueva dieta', objective: '', notes: '', training: {},
            goals: active ? {...active.goals} : {kcal: 2000, p: 100, c: 250, g: 65},
            meals: DISH_CATS.map(o => ({key: o.id, name: o.name, time: o.time, target: o.target, intent: o.intent, options: []})),
        });
        setSelectedId(created._id);
    };
    const onDuplicate = async (diet: Diet) => {
        const created = await createDiet.mutateAsync({...toDietPayload(diet), name: diet.name + ' (copia)'});
        setSelectedId(created._id);
    };
    /* La primera dieta de una cuenta queda activa sola: no tiene sentido pedir un click más. */
    const onActivate = (diet: Diet) => activate.mutate({activeDietId: diet._id});

    return (
        <section className={'flex flex-col gap-[var(--consus-space-6)]'}>
            <PageHeader eyebrow={'Dietas'} title={'Tus dietas'}
                        description={'La dieta activa define las opciones que ves al registrar y los objetivos que mide Progreso.'}
                        actions={<Button intent={'brand'} loading={createDiet.isPending} onClick={onNew}>Nueva dieta</Button>}/>
            {isLoading ? <Loader center/> : (
                <>
                    <div className={'grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-[var(--consus-space-4)]'}>
                        {diets.map(dt => {
                            const isActive = dt._id === active?._id;
                            const nOptions = dt.meals.reduce((a, m) => a + m.options.length, 0);
                            return (
                                <div key={dt._id} role={'button'} tabIndex={0} aria-pressed={dt._id === selected?._id}
                                     onClick={() => setSelectedId(dt._id)}
                                     onKeyDown={e => e.key === 'Enter' && setSelectedId(dt._id)}
                                     className={'flex cursor-pointer flex-col gap-[var(--consus-space-2)] rounded-[var(--consus-radius-xl)] p-[var(--consus-space-5)] shadow-1 hover:shadow-2'}
                                     style={{
                                         border: dt._id === selected?._id ? '2px solid var(--consus-border-brand)' : '1px solid var(--consus-border-muted)',
                                         background: isActive ? 'var(--consus-bg-brand-soft)' : 'var(--consus-bg-surface)',
                                     }}>
                                    <div className={'flex items-start justify-between gap-[var(--consus-space-2)]'}>
                                        <Text size={'md'} weight={'bold'} leading={'tight'}>{dt.name}</Text>
                                        {isActive && <Badge intent={'brand'} variant={'solid'} size={'sm'} dot>Activa</Badge>}
                                    </div>
                                    <Text size={'xs'} color={'muted'} lines={2}>{dt.objective || 'Sin objetivo escrito'}</Text>
                                    <div className={'mt-[var(--consus-space-2)] flex items-baseline gap-[var(--consus-space-2)]'}>
                                        <Text size={'xlg'} weight={'bold'}>{fmt(dt.goals.kcal)}</Text>
                                        <Text size={'xs'} color={'subtle'}>kcal por día</Text>
                                    </div>
                                    <Text size={'xs'} color={'muted'}>P {decimal(dt.goals.p)} g · C {decimal(dt.goals.c)} g · G {decimal(dt.goals.g)} g</Text>
                                    <div className={'mt-auto flex flex-wrap items-center justify-between gap-[var(--consus-space-2)] border-t border-line-muted pt-[var(--consus-space-3)]'}>
                                        <Text size={'xxs'} color={'subtle'}>{dt.meals.length} comidas · {nOptions} opciones</Text>
                                        {!isActive && (
                                            <Button size={'sm'} variant={'outline'} intent={'brand'}
                                                    onClick={e => {
                                                        e.stopPropagation();
                                                        onActivate(dt);
                                                        setSelectedId(dt._id);
                                                    }}>Usar esta dieta</Button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    {selected && (
                        <DietEditor key={selected._id} diet={selected} isActive={selected._id === active?._id}
                                    canDelete={diets.length > 1}
                                    onActivate={() => onActivate(selected)}
                                    onDuplicate={() => onDuplicate(selected)}
                                    onDeleted={() => setSelectedId(null)}/>
                    )}
                    {!selected && (
                        <Text size={'sm'} color={'muted'}>Todavía no tenés dietas. Creá una con «Nueva dieta» o cargá el plan de ejemplo desde Hoy.</Text>
                    )}
                </>
            )}
        </section>
    );
};
