import {useState} from "react";
import {Button, Input, Modal} from "@consus/react-ui";
import {Profile} from "../../profile/profile.interface";
import {useSaveProfile} from "../../profile/profile.hooks";
import {decimal, num} from "../../shared/format.utils";

export const GoalModal = ({profile, onClose}: { profile: Profile, onClose: () => void }) => {
    const [start, setStart] = useState(profile.startWeight ? decimal(profile.startWeight) : '');
    const [target, setTarget] = useState(profile.targetWeight ? decimal(profile.targetWeight) : '');
    const save = useSaveProfile('Objetivo guardado');
    const valid = num(start) >= 20 && num(target) >= 20;

    const onSave = async () => {
        await save.mutateAsync({startWeight: num(start), targetWeight: num(target)});
        onClose();
    };

    return (
        <Modal open onClose={onClose} title={'Objetivo de peso'} description={'De dónde arrancaste y a dónde querés llegar.'} size={'sm'}
               footer={<div className={'flex justify-end gap-[var(--consus-space-2)]'}>
                   <Button variant={'outline'} intent={'neutral'} onClick={onClose}>Cancelar</Button>
                   <Button intent={'brand'} disabled={!valid} loading={save.isPending} onClick={onSave}>Guardar</Button>
               </div>}>
            <div className={'grid grid-cols-2 gap-[var(--consus-space-3)]'}>
                <Input label={'Peso inicial (kg)'} value={start} onTextChange={setStart} placeholder={'63,4'}/>
                <Input label={'Peso objetivo (kg)'} value={target} onTextChange={setTarget} placeholder={'70'}/>
            </div>
        </Modal>
    );
};
