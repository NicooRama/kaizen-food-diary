import {useMemo, useState} from "react";
import {Avatar, Input, SearchField, Text} from "@consus/react-ui";
import {useFoods, useSaveFood} from "../../foods/food.hooks";
import {Food} from "../../foods/food.interface";
import {defaultQty, parseQuick} from "../../foods/food.utils";
import {norm, num} from "../format.utils";
import {fullWidthSearch} from "../intent.utils";

interface Props {
    onAdd: (foodId: string, qty: number) => void;
    placeholder?: string;
}

/**
 * Buscar un ingrediente de la despensa y sumarlo con su cantidad, o crearlo ahí
 * mismo si no existe — sin salir del plato o del registro que se está armando.
 *
 * Al crear acepta la misma carga rápida que Ingredientes («Kéfir: 60 3 4 3»), así
 * el ingrediente nuevo ya suma calorías.
 */
export const IngredientPicker = ({onAdd, placeholder = 'Sumar un ingrediente…'}: Props) => {
    const [foods] = useFoods();
    const saveFood = useSaveFood();
    const [q, setQ] = useState('');
    const [qty, setQty] = useState('');

    const name = q.split(':')[0].trim();
    const nn = norm(name);
    const results = useMemo(() => !nn ? [] : foods
        .filter(f => norm(f.name).includes(nn))
        .sort((a, b) => (Number(!norm(a.name).startsWith(nn)) - Number(!norm(b.name).startsWith(nn))) || a.name.localeCompare(b.name))
        .slice(0, 6), [foods, nn]);
    const exact = foods.find(f => norm(f.name) === nn);

    const reset = () => {
        setQ('');
        setQty('');
    };
    const pick = (f: Food) => {
        onAdd(f._id, num(qty) || defaultQty(f));
        reset();
    };
    const create = async () => {
        if (!name || saveFood.isPending) return;
        const parsed = parseQuick(q, 'g');
        const created = await saveFood.mutateAsync({food: {...parsed, fodmap: 'ok'}});
        onAdd(created._id, num(qty) || defaultQty(created));
        reset();
    };
    const submit = () => exact ? pick(exact) : results.length ? pick(results[0]) : create();

    return (
        <div className={'flex flex-col gap-[var(--consus-space-2)] pt-[var(--consus-space-2)]'}>
            <div className={'flex items-start gap-[var(--consus-space-2)]'}>
                <div className={'min-w-0 flex-auto'}>
                    <SearchField value={q} onChange={setQ} onSubmit={submit} submitLabel={'Agregar'}
                                 loading={saveFood.isPending} placeholder={placeholder}
                                 aria-label={'Buscar ingrediente'} className={fullWidthSearch}/>
                </div>
                <div className={'w-[88px] flex-shrink-0'}>
                    <Input type={'number'} value={qty} onTextChange={setQty} placeholder={'Cant.'} aria-label={'Cantidad'}/>
                </div>
            </div>
            {!!nn && (
                <div className={'flex flex-wrap gap-[var(--consus-space-2)]'}>
                    {results.map(f => (
                        <button key={f._id} type={'button'} onClick={() => pick(f)}
                                className={'flex cursor-pointer items-center gap-[var(--consus-space-2)] rounded-full border border-line bg-surface py-[3px] pr-[12px] pl-[3px] hover:border-brand-line hover:bg-brand-soft'}>
                            <Avatar name={f.name} src={f.photo || undefined} size={'sm'} intent={'brand'}/>
                            <Text size={'xs'} weight={'semiBold'}>{f.name}</Text>
                        </button>
                    ))}
                    {!exact && (
                        <button type={'button'} onClick={create} disabled={saveFood.isPending}
                                className={'flex min-h-[38px] cursor-pointer items-center rounded-full border border-dashed border-brand-line px-[14px] hover:bg-brand-soft'}>
                            <Text size={'xs'} weight={'semiBold'} intent={'brand'}>+ Crear «{name}»</Text>
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};
