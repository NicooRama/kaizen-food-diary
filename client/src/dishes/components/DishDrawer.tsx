import {useState} from "react";
import {Button, Drawer, Input, SegmentedControl, Text} from "@consus/react-ui";
import {Dish, DishCategory} from "../dish.interface";
import {catOf, DISH_CATS} from "../dish.constants";
import {useRemoveDish, useSaveDish} from "../dish.hooks";
import {useFoodLookup} from "../../foods/food.hooks";
import {calc} from "../../foods/food.utils";
import {tint} from "../../shared/intent.utils";
import {DraftItem, fromDraft, ItemRows, toDraft} from "../../shared/components/ItemRows";
import {IngredientPicker} from "../../shared/components/IngredientPicker";
import {TotalsBar} from "../../shared/components/TotalsBar";
import {PhotoDrop} from "../../shared/components/PhotoDrop";
import {PhotoSearch} from "../../shared/components/PhotoSearch";
import {AiPhotoButton} from "../../shared/components/AiPhotoButton";
import {AiDishItem, generateDishPhoto} from "../../shared/ai.photo";

interface Props {
    dish: Dish | null;
    defaultOcc: DishCategory;
    nextCode: string;
    onClose: () => void;
}

interface DishForm {
    code: string;
    name: string;
    occ: DishCategory;
    items: DraftItem[];
    photo: string | null;
}

export const DishDrawer = ({dish, defaultOcc, nextCode, onClose}: Props) => {
    const [f, setF] = useState<DishForm>(() => dish
        ? {code: dish.code, name: dish.name, occ: dish.occ, items: toDraft(dish.items), photo: dish.photo || null}
        : {code: nextCode, name: '', occ: defaultOcc, items: [], photo: null});
    const save = useSaveDish();
    const remove = useRemoveDish();
    const food = useFoodLookup();
    const set = (changes: Partial<DishForm>) => setF(prev => ({...prev, ...changes}));
    const t = tint(catOf(f.occ).intent);
    /* La foto con IA se arma con los ingredientes cargados (sin los borrados ni los que están en 0). */
    const aiItems: AiDishItem[] = fromDraft(f.items)
        .map(it => ({it, fd: food(it.foodId)}))
        .filter(({it, fd}) => fd._id && it.qty > 0)
        .map(({it, fd}) => ({name: fd.name, qty: it.qty, unit: fd.unit}));

    const onSave = async () => {
        await save.mutateAsync({
            id: dish?._id,
            dish: {code: f.code.trim() || 'P', name: f.name.trim() || 'Plato sin nombre', occ: f.occ, items: fromDraft(f.items), photo: f.photo},
        });
        onClose();
    };
    const onDelete = async () => {
        if (!dish) return;
        await remove.mutateAsync(dish._id);
        onClose();
    };

    return (
        <Drawer open onClose={onClose} title={dish ? 'Editar plato' : 'Nuevo plato'} width={520}
                footer={<div className={'flex flex-wrap justify-end gap-[var(--consus-space-2)]'}>
                    {dish && <Button variant={'ghost'} intent={'danger'} className={'mr-auto'} loading={remove.isPending} onClick={onDelete}>Eliminar plato</Button>}
                    <Button variant={'outline'} intent={'neutral'} onClick={onClose}>Cancelar</Button>
                    <Button intent={'brand'} loading={save.isPending} onClick={onSave}>Guardar plato</Button>
                </div>}>
            <div className={'flex flex-col gap-[var(--consus-space-5)]'}>
                <div className={'flex flex-col gap-[var(--consus-space-1)]'}>
                    <PhotoDrop label={'Foto del plato'} onPhoto={photo => set({photo})}
                               className={'flex h-[160px] w-full cursor-pointer flex-col items-center justify-center gap-[var(--consus-space-1)] rounded-[var(--consus-radius-lg)] border border-dashed border-line'}
                               style={{background: t.bg, ...(f.photo ? {backgroundImage: `url("${f.photo}")`, backgroundSize: 'cover', backgroundPosition: 'center'} : {})}}>
                        {!f.photo && <>
                            <span style={{fontSize: 40, fontWeight: 700, color: t.fg}}>{f.code}</span>
                            <Text size={'xs'} color={'muted'}>Tocá o arrastrá una foto del plato</Text>
                        </>}
                    </PhotoDrop>
                    <div className={'flex flex-wrap items-start justify-between gap-[var(--consus-space-2)] pt-[var(--consus-space-1)]'}>
                        <AiPhotoButton generate={aiItems.length ? () => generateDishPhoto(f.name.trim(), aiItems) : null}
                                       missingHint={'Agregá los ingredientes del plato primero: la foto se arma con ellos.'} onPhoto={photo => set({photo})}/>
                        {f.photo && <Button size={'sm'} variant={'link'} intent={'danger'} onClick={() => set({photo: null})}>Quitar foto</Button>}
                    </div>
                </div>
                <PhotoSearch initialQuery={dish?.name || ''} fallbackQuery={f.name} selected={f.photo} onPick={photo => set({photo})}
                             placeholder={'Nombre del plato…'}/>
                <div className={'grid grid-cols-[96px_minmax(0,1fr)] gap-[var(--consus-space-3)]'}>
                    <Input label={'Código'} value={f.code} onTextChange={code => set({code})}/>
                    <Input label={'Nombre'} value={f.name} onTextChange={name => set({name})}/>
                </div>
                <div className={'flex flex-col gap-[6px]'}>
                    <Text size={'xs'} weight={'semiBold'}>Comida habitual</Text>
                    <SegmentedControl label={'Comida habitual'} size={'sm'} fullWidth value={f.occ} onChange={occ => set({occ})}
                                      options={DISH_CATS.map(o => ({value: o.id, label: o.name}))}/>
                    <Text size={'xxs'} color={'subtle'}>Igual lo podés usar en cualquier otra comida al registrar.</Text>
                </div>
                <div className={'flex flex-col gap-[var(--consus-space-2)]'}>
                    <Text size={'sm'} weight={'bold'}>Ingredientes</Text>
                    <ItemRows items={f.items} onChange={items => set({items})} food={food}/>
                    <IngredientPicker placeholder={'Buscar o crear ingrediente…'}
                                      onAdd={(foodId, qty) => setF(prev => ({...prev, items: [...prev.items, {foodId, qty: String(qty)}]}))}/>
                </div>
                <TotalsBar totals={calc(fromDraft(f.items), food)}/>
            </div>
        </Drawer>
    );
};
