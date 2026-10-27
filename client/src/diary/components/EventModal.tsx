import {useState} from "react";
import {Button, Input, Modal, SegmentedControl, Textarea} from "@consus/react-ui";
import {EventRequest} from "../DiaryModals";
import {EventPayload, EventType} from "../diary.interface";
import {EV, EVENT_TYPE_OPTIONS} from "../diary.constants";
import {useRemoveEvent, useSaveEvent} from "../diary.hooks";
import {nowTime} from "../../shared/date.utils";
import {NativeInput} from "../../shared/components/NativeInput";

export const EventModal = ({request, onClose}: { request: EventRequest, onClose: () => void }) => {
    const [form, setForm] = useState<EventPayload>(() => request.event
        ? {date: request.event.date, time: request.event.time, type: request.event.type, title: request.event.title, value: request.event.value, detail: request.event.detail}
        : {date: request.date, time: nowTime(), type: request.type || 'entreno', title: '', value: '', detail: '', ...request.preset});
    const save = useSaveEvent();
    const remove = useRemoveEvent();
    const set = (changes: Partial<EventPayload>) => setForm(f => ({...f, ...changes}));
    const t = EV[form.type] || EV.libre;
    const id = request.event?._id;

    const onSave = async () => {
        /* El título de un peso es siempre "Peso"; los demás, si quedan vacíos, toman el nombre del tipo. */
        const title = form.type === 'peso' ? 'Peso' : (t.titleLabel ? form.title.trim() : '') || t.label;
        await save.mutateAsync({id, event: {...form, title, value: t.valueLabel ? form.value.trim() : ''}});
        onClose();
    };
    const onDelete = async () => {
        if (!id) return;
        await remove.mutateAsync(id);
        onClose();
    };

    return (
        <Modal open onClose={onClose} title={id ? 'Editar evento' : 'Registrar evento'} size={'md'} closeOnBackdrop={false}>
            <div className={'flex flex-col gap-[var(--consus-space-5)]'}>
                <SegmentedControl label={'Tipo de evento'} variant={'pill'} fullWidth options={EVENT_TYPE_OPTIONS}
                                  value={form.type} onChange={(v: EventType) => set({type: v})}/>
                <div className={'grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-[var(--consus-space-3)]'}>
                    <NativeInput type={'date'} label={'Fecha'} value={form.date} onChange={date => set({date})}/>
                    <NativeInput type={'time'} label={'Hora'} value={form.time} onChange={time => set({time})}/>
                </div>
                {(t.titleLabel || t.valueLabel) && (
                    <div className={'grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-[var(--consus-space-3)]'}>
                        {t.titleLabel && <Input label={t.titleLabel} value={form.title} onTextChange={title => set({title})} placeholder={t.titlePh}/>}
                        {t.valueLabel && <Input label={t.valueLabel} value={form.value} onTextChange={value => set({value})} placeholder={t.valuePh}/>}
                    </div>
                )}
                <Textarea label={'Observación'} value={form.detail} onChange={detail => set({detail})} placeholder={t.detailPh} rows={3}/>
                <div className={'flex flex-wrap justify-end gap-[var(--consus-space-2)]'}>
                    {id && <Button variant={'ghost'} intent={'danger'} className={'mr-auto'} loading={remove.isPending} onClick={onDelete}>Eliminar evento</Button>}
                    <Button variant={'outline'} intent={'neutral'} onClick={onClose}>Cancelar</Button>
                    <Button intent={'brand'} loading={save.isPending} onClick={onSave}>Guardar</Button>
                </div>
            </div>
        </Modal>
    );
};
