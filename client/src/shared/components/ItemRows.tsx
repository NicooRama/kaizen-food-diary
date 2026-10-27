import {Avatar, Badge, Button, Input, Text} from "@consus/react-ui";
import {Item} from "../../foods/food.interface";
import {calc, FOD, FoodLookup, isIncomplete, unitTxt} from "../../foods/food.utils";
import {fmt, num} from "../format.utils";

/* Una línea en edición: la cantidad es texto mientras se escribe ("1,5", ""). */
export interface DraftItem {
    foodId: string;
    qty: string;
}

export const toDraft = (items: Item[]): DraftItem[] => items.map(i => ({foodId: i.foodId, qty: String(i.qty)}));
export const fromDraft = (items: DraftItem[]): Item[] => items.map(i => ({foodId: i.foodId, qty: num(i.qty)}));

interface Props {
    items: DraftItem[];
    onChange: (items: DraftItem[]) => void;
    food: FoodLookup;
    /** La receta original: con ella cada fila marca lo que se cambió o agregó. */
    base?: Item[] | null;
}

/** Los ingredientes de un plato o de un registro, con su cantidad editable. */
export const ItemRows = ({items, onChange, food, base}: Props) => (
    <>
        {items.map((it, j) => {
            const f = food(it.foodId);
            const fz = FOD[f.fodmap] || FOD.ok;
            const original = base?.find(x => x.foodId === it.foodId);
            const changed = !!base && (!original || num(original.qty) !== num(it.qty));
            const sub = (isIncomplete(f) ? 'Sin datos nutricionales' : fmt(calc([{foodId: it.foodId, qty: num(it.qty)}], food).kcal) + ' kcal')
                + (changed ? (original ? ' · receta: ' + original.qty + ' ' + unitTxt(f, original.qty) : ' · agregado') : '');
            return (
                <div key={it.foodId + j} className={'flex items-center gap-[var(--consus-space-3)] border-t border-line-muted py-[var(--consus-space-2)]'}>
                    <Avatar name={f.name} src={f.photo || undefined} size={'sm'} intent={f.fodmap === 'evitar' ? 'danger' : 'brand'}/>
                    <div className={'flex min-w-0 flex-1 flex-col'}>
                        <div className={'flex flex-wrap items-center gap-[var(--consus-space-2)]'}>
                            <Text size={'sm'}>{f.name}</Text>
                            {f.fodmap !== 'ok' && <Badge intent={fz.intent} variant={'soft'} size={'xs'}>{fz.label} FODMAP</Badge>}
                        </div>
                        <Text size={'xxs'} intent={changed ? 'warning' : undefined} color={changed ? undefined : 'subtle'}>{sub}</Text>
                    </div>
                    <div className={'w-[84px]'}>
                        <Input size={'sm'} type={'number'} value={it.qty} aria-label={'Cantidad de ' + f.name}
                               onTextChange={v => onChange(items.map((x, k) => k === j ? {...x, qty: v} : x))}/>
                    </div>
                    <Text size={'xs'} color={'muted'} className={'w-[56px]'}>{unitTxt(f, it.qty)}</Text>
                    <Button size={'sm'} variant={'ghost'} intent={'danger'}
                            onClick={() => onChange(items.filter((_, k) => k !== j))}>Quitar</Button>
                </div>
            );
        })}
    </>
);
