import {useState} from "react";
import {Button, Drawer, Input, Select, Text, Textarea} from "@consus/react-ui";
import {Utensil, UtensilType} from "../utensil.interface";
import {typeOf, UTENSIL_TYPES} from "../utensil.constants";
import {useRemoveUtensil, useSaveUtensil} from "../utensil.hooks";
import {num} from "../../shared/format.utils";
import {photoStyle} from "../../shared/intent.utils";
import {PhotoDrop} from "../../shared/components/PhotoDrop";

interface Props {
    utensil: Utensil | null;
    onClose: () => void;
}

interface UtensilForm {
    name: string;
    type: UtensilType;
    weight: string;
    detail: string;
    photo: string | null;
}

export const UtensilDrawer = ({utensil, onClose}: Props) => {
    const [f, setF] = useState<UtensilForm>(() => utensil
        ? {name: utensil.name, type: utensil.type, weight: String(utensil.weight), detail: utensil.detail || '', photo: utensil.photo || null}
        : {name: '', type: 'olla', weight: '', detail: '', photo: null});
    const [touched, setTouched] = useState(false);
    const save = useSaveUtensil();
    const remove = useRemoveUtensil();
    const set = (changes: Partial<UtensilForm>) => setF(prev => ({...prev, ...changes}));

    const missingName = !f.name.trim();
    const missingWeight = !f.weight.trim() || num(f.weight) < 0;
    const onSave = async () => {
        if (missingName || missingWeight) return setTouched(true);
        await save.mutateAsync({
            id: utensil?._id,
            utensil: {name: f.name.trim(), type: f.type, weight: num(f.weight), detail: f.detail.trim(), photo: f.photo},
        });
        onClose();
    };
    const onDelete = async () => {
        if (!utensil) return;
        await remove.mutateAsync(utensil._id);
        onClose();
    };

    return (
        <Drawer open onClose={onClose} title={utensil ? 'Editar utensilio' : 'Nuevo utensilio'} width={460}
                footer={<div className={'flex flex-wrap justify-end gap-[var(--consus-space-2)]'}>
                    {utensil && <Button variant={'ghost'} intent={'danger'} className={'mr-auto'} loading={remove.isPending} onClick={onDelete}>Eliminar</Button>}
                    <Button variant={'outline'} intent={'neutral'} onClick={onClose}>Cancelar</Button>
                    <Button intent={'brand'} loading={save.isPending} onClick={onSave}>{utensil ? 'Guardar' : 'Crear utensilio'}</Button>
                </div>}>
            <div className={'flex flex-col gap-[var(--consus-space-5)]'}>
                <div className={'flex items-center gap-[var(--consus-space-4)]'}>
                    <PhotoDrop label={'Foto del utensilio'} onPhoto={photo => set({photo})}
                               className={'flex size-[112px] flex-shrink-0 cursor-pointer items-center justify-center rounded-[var(--consus-radius-lg)] border border-dashed border-line bg-surface-sunken text-center'}
                               style={photoStyle(f.photo)}>
                        {!f.photo && <Text size={'xxs'} color={'subtle'}>Tocá o arrastrá una foto</Text>}
                    </PhotoDrop>
                    <div className={'flex flex-col items-start gap-[var(--consus-space-2)]'}>
                        {f.photo && <Button size={'sm'} variant={'link'} intent={'danger'} onClick={() => set({photo: null})}>Quitar foto</Button>}
                        <Text size={'xxs'} color={'subtle'}>JPG o PNG. Sirve para reconocer cuál es cuando tenés varios parecidos.</Text>
                    </div>
                </div>
                <Input label={'Nombre'} value={f.name} placeholder={'Ej.: Olla grande de acero'} required
                       errorText={touched && missingName ? 'Poné un nombre para reconocerlo' : undefined}
                       onTextChange={name => set({name})}/>
                <div className={'flex flex-col gap-[6px]'}>
                    <Text size={'xs'} weight={'semiBold'}>Tipo</Text>
                    <Select aria-label={'Tipo de utensilio'} items={UTENSIL_TYPES} render={'name'}
                            selected={typeOf(f.type)} onChange={t => set({type: t.id})}/>
                </div>
                <div className={'flex flex-col gap-[var(--consus-space-2)] rounded-[var(--consus-radius-lg)] bg-brand-soft p-[var(--consus-space-4)]'}>
                    <div className={'flex flex-wrap items-end gap-[var(--consus-space-3)]'}>
                        <div className={'w-[180px]'}>
                            <Input label={'Peso vacío'} type={'number'} required value={f.weight} placeholder={'Ej.: 850'}
                                   errorText={touched && missingWeight ? 'Indicá cuánto pesa vacío' : undefined}
                                   onTextChange={weight => set({weight})}/>
                        </div>
                        <Text size={'sm'} color={'muted'} className={'pb-[10px]'}>gramos</Text>
                    </div>
                    <Text size={'xxs'} color={'subtle'}>
                        Pesalo vacío, limpio y seco (con la tapa si la vas a usar al pesar). Después se descuenta del total para saber cuánta comida hay.
                    </Text>
                </div>
                <Textarea label={'Observación'} value={f.detail} onChange={detail => set({detail})} rows={3}
                          placeholder={'Ej.: con tapa de vidrio, la del estante de arriba…'}/>
            </div>
        </Drawer>
    );
};
