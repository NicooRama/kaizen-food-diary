import {useState} from "react";
import {Button, Checkbox, Drawer, Input, Text, Textarea} from "@consus/react-ui";
import {StoragePlace, Vegetable} from "../vegetable.interface";
import {STORAGE_PLACES} from "../vegetable.constants";
import {useSaveVegetable} from "../vegetable.hooks";
import {num} from "../../shared/format.utils";
import {PhotoDrop} from "../../shared/components/PhotoDrop";
import {PhotoSearch} from "../../shared/components/PhotoSearch";
import {AiPhotoButton} from "../../shared/components/AiPhotoButton";
import {generateFoodPhoto} from "../../shared/ai.photo";

interface Props {
    /** La verdura a editar, o `null` para crear una nueva. */
    vegetable: Vegetable | null;
    onClose: () => void;
}

interface VegetableForm {
    name: string;
    avg: string;
    large: string;
    small: string;
    places: StoragePlace[];
    method: string;
    maxTime: string;
    maxDays: string;
    photo: string | null;
}

const text = (v?: number) => v ? String(v) : '';

const WEIGHTS: ['avg' | 'large' | 'small', string][] = [['avg', 'Promedio'], ['large', 'Grande'], ['small', 'Chico']];

export const VegetableDrawer = ({vegetable, onClose}: Props) => {
    const isNew = !vegetable;
    const [f, setF] = useState<VegetableForm>({
        name: vegetable?.name || '', avg: text(vegetable?.avg), large: text(vegetable?.large), small: text(vegetable?.small),
        places: vegetable?.places || [], method: vegetable?.method || '', maxTime: vegetable?.maxTime || '', maxDays: text(vegetable?.maxDays),
        photo: vegetable?.photo || null,
    });
    const [touched, setTouched] = useState(false);
    const save = useSaveVegetable();
    const set = (changes: Partial<VegetableForm>) => setF(prev => ({...prev, ...changes}));
    const togglePlace = (p: StoragePlace, on: boolean) =>
        set({places: on ? [...f.places, p] : f.places.filter(x => x !== p)});

    const errors = {
        name: !f.name.trim() ? 'Indicá el nombre' : undefined,
        avg: !num(f.avg) ? 'Requerido' : undefined,
        large: !num(f.large) ? 'Requerido' : undefined,
        small: !num(f.small) ? 'Requerido' : undefined,
        places: !f.places.length ? 'Elegí al menos un lugar' : undefined,
        maxDays: !Math.round(num(f.maxDays)) ? 'Indicá cuántos días dura' : undefined,
    };
    /* Los errores aparecen recién después del primer intento de guardar. */
    const show = (e?: string) => touched ? e : undefined;

    const onSave = async () => {
        if (Object.values(errors).some(Boolean)) return setTouched(true);
        await save.mutateAsync({
            id: vegetable?._id,
            vegetable: {
                name: f.name.trim(), avg: num(f.avg), large: num(f.large), small: num(f.small), places: f.places,
                method: f.method.trim(), maxTime: f.maxTime.trim(), maxDays: Math.round(num(f.maxDays)), photo: f.photo,
            },
        });
        onClose();
    };

    return (
        <Drawer open onClose={onClose} title={isNew ? 'Nueva verdura' : 'Editar verdura'} width={460}
                footer={<div className={'flex justify-end gap-[var(--consus-space-2)]'}>
                    <Button variant={'outline'} intent={'neutral'} onClick={onClose}>Cancelar</Button>
                    <Button intent={'brand'} loading={save.isPending} onClick={onSave}>{isNew ? 'Crear verdura' : 'Guardar'}</Button>
                </div>}>
            <div className={'flex flex-col gap-[var(--consus-space-5)]'}>
                {/* Igual que en los ingredientes: subirla, buscarla en Google o generarla con IA. */}
                <div className={'flex items-center gap-[var(--consus-space-4)]'}>
                    <PhotoDrop label={'Foto de la verdura'} onPhoto={photo => set({photo})}
                               className={'flex size-[112px] flex-shrink-0 cursor-pointer items-center justify-center rounded-[var(--consus-radius-lg)] border border-dashed border-line bg-surface-sunken text-center'}
                               style={f.photo ? {backgroundImage: `url("${f.photo}")`, backgroundSize: 'cover', backgroundPosition: 'center'} : undefined}>
                        {!f.photo && <Text size={'xxs'} color={'subtle'}>Arrastrá una foto acá</Text>}
                    </PhotoDrop>
                    <div className={'flex flex-col items-start gap-[var(--consus-space-2)]'}>
                        {f.photo && <Button size={'sm'} variant={'link'} intent={'danger'} onClick={() => set({photo: null})}>Quitar foto</Button>}
                        <Text size={'xxs'} color={'subtle'}>JPG o PNG. Se recorta en cuadrado.</Text>
                        <AiPhotoButton generate={f.name.trim() ? () => generateFoodPhoto(f.name.trim()) : null}
                                       missingHint={'Escribí el nombre de la verdura primero.'} onPhoto={photo => set({photo})}/>
                    </div>
                </div>

                <PhotoSearch initialQuery={vegetable?.name || ''} fallbackQuery={f.name} selected={f.photo}
                             onPick={photo => set({photo})} placeholder={'Nombre de la verdura…'}/>

                <Input label={'Nombre'} value={f.name} placeholder={'Ej.: Berenjena'} errorText={show(errors.name)}
                       onTextChange={name => set({name})}/>

                <div className={'flex flex-col gap-[var(--consus-space-2)]'}>
                    <Text size={'xs'} weight={'semiBold'}>Peso por unidad (g)</Text>
                    <div className={'grid grid-cols-3 gap-[var(--consus-space-3)]'}>
                        {WEIGHTS.map(([key, label]) => (
                            <Input key={key} label={label} type={'number'} value={f[key]} errorText={show(errors[key])}
                                   onTextChange={value => set({[key]: value})}/>
                        ))}
                    </div>
                    <Text size={'xxs'} color={'subtle'}>Cruda y entera, con cáscara.</Text>
                </div>

                <div className={'flex flex-col gap-[var(--consus-space-2)]'}>
                    <Text size={'xs'} weight={'semiBold'}>Dónde se guarda</Text>
                    <div className={'flex flex-wrap gap-[var(--consus-space-4)]'}>
                        {STORAGE_PLACES.map(p => (
                            <Checkbox key={p.value} checked={f.places.includes(p.value)}
                                      onChange={on => togglePlace(p.value, on)}>{p.label}</Checkbox>
                        ))}
                    </div>
                    {show(errors.places) && <Text size={'xxs'} intent={'danger'}>{errors.places}</Text>}
                </div>

                <Textarea label={'Método de conservación'} value={f.method} onChange={method => set({method})} rows={3}
                          placeholder={'Ej.: Heladera, en el cajón de verduras, sin lavar.'}/>

                <Input label={'Tiempo máximo de conservación'} value={f.maxTime} placeholder={'Ej.: 5–7 días'}
                       onTextChange={maxTime => set({maxTime})}/>
                <div className={'flex flex-col gap-[var(--consus-space-1)]'}>
                    <div className={'w-[180px]'}>
                        <Input label={'Días que dura, como máximo'} type={'number'} value={f.maxDays} errorText={show(errors.maxDays)}
                               onTextChange={maxDays => set({maxDays})}/>
                    </div>
                    <Text size={'xxs'} color={'subtle'}>En su lugar principal. Se usa para ordenar y para el filtro «Cuánto dura».</Text>
                </div>
            </div>
        </Drawer>
    );
};
