import {useState} from "react";
import {useNavigate, useParams} from "react-router-dom";
import {AutoGrid, Badge, Breadcrumb, Button, Card, EmptyState, Loader, Stat, Text} from "@consus/react-ui";
import {STORAGE_PLACES} from "./vegetable.constants";
import {useVegetables} from "./vegetable.hooks";
import {VegetableDrawer} from "./components/VegetableDrawer";
import {PageHeader} from "../shared/components/PageHeader";
import {useProfile} from "../profile/profile.hooks";

const LIST = '/informacion/verduras';

/* El detalle sale de la misma lista cacheada que la guía: no hay un pedido aparte
   y, al editar, la pantalla se actualiza con lo que devolvió el server. */
export const VegetableDetailPage = () => {
    const {id} = useParams();
    const navigate = useNavigate();
    const [vegetables, isLoading] = useVegetables();
    const [{isAdmin}] = useProfile();
    const [editing, setEditing] = useState(false);
    const vegetable = vegetables.find(v => v._id === id);

    if (isLoading) return <Loader center/>;
    if (!vegetable) return (
        <EmptyState title={'No encontramos esa verdura'} description={'Puede que la hayan quitado de la guía.'}
                    action={<Button intent={'brand'} onClick={() => navigate(LIST)}>Volver a verduras</Button>}/>
    );

    return (
        <section className={'flex flex-col gap-[var(--consus-space-6)]'}>
            {/* Sin `showTitle`: el nombre ya es el título del PageHeader. */}
            <Breadcrumb items={[{link: LIST, label: 'Verduras'}]} title={vegetable.name} showTitle={false}/>
            <div className={'flex items-center gap-[var(--consus-space-5)]'}>
                {vegetable.photo && (
                    <img src={vegetable.photo} alt={vegetable.name}
                         className={'size-[112px] flex-shrink-0 rounded-[var(--consus-radius-lg)] object-cover'}/>
                )}
                <div className={'min-w-0 flex-1'}>
                    <PageHeader eyebrow={'Información'} title={vegetable.name}
                                description={'Pesos de referencia, cruda y con cáscara.'}
                                actions={isAdmin && <Button variant={'outline'} intent={'neutral'} onClick={() => setEditing(true)}>Editar</Button>}/>
                </div>
            </div>

            <Card padding={'md'} elevation={1} radius={'lg'}>
                <div className={'flex flex-col gap-[var(--consus-space-4)]'}>
                    <Text size={'xs'} weight={'semiBold'}>Peso por unidad</Text>
                    <AutoGrid minItemWidth={140}>
                        <Stat label={'Promedio'} value={`${vegetable.avg} g`} size={'lg'}/>
                        <Stat label={'Grande'} value={`${vegetable.large} g`}/>
                        <Stat label={'Chico'} value={`${vegetable.small} g`}/>
                    </AutoGrid>
                </div>
            </Card>

            <Card padding={'md'} elevation={1} radius={'lg'}>
                <div className={'flex flex-col gap-[var(--consus-space-4)]'}>
                    <Text size={'xs'} weight={'semiBold'}>Conservación</Text>
                    <div className={'flex flex-wrap gap-[var(--consus-space-1)]'}>
                        {vegetable.places.map(p => (
                            <Badge key={p} intent={p === 'heladera' ? 'info' : 'warning'} variant={'soft'} size={'sm'}>
                                {STORAGE_PLACES.find(s => s.value === p)?.label}
                            </Badge>
                        ))}
                    </div>
                    {vegetable.method && <Text size={'sm'}>{vegetable.method}</Text>}
                    {/* Es una frase ("1 semana a temperatura ambiente, 3–4 semanas en la
                        heladera"), no una cifra: como `Stat` quedaba enorme y apretada. */}
                    <div className={'flex flex-col gap-[var(--consus-space-1)]'}>
                        <Text size={'xs'} color={'muted'}>Tiempo máximo</Text>
                        <Text size={'sm'} weight={'semiBold'}>{vegetable.maxTime || `${vegetable.maxDays} días`}</Text>
                    </div>
                </div>
            </Card>

            {editing && <VegetableDrawer vegetable={vegetable} onClose={() => setEditing(false)}/>}
        </section>
    );
};
