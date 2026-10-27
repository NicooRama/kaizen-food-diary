import {useEffect, useRef, useState} from "react";
import {Button, Drawer, Input, SegmentedControl, Text} from "@consus/react-ui";
import {Fodmap, Food, FoodPayload, FoodUnit} from "../food.interface";
import {FOD, perLabel, UNIT_OPTIONS} from "../food.utils";
import {useSaveFood} from "../food.hooks";
import {MacroResult, searchMacros} from "../food.search";
import {decimal, fmt, num} from "../../shared/format.utils";
import {PhotoDrop} from "../../shared/components/PhotoDrop";
import {PhotoSearch} from "../../shared/components/PhotoSearch";
import {AiPhotoButton} from "../../shared/components/AiPhotoButton";
import {generateFoodPhoto} from "../../shared/ai.photo";

interface Props {
    /** El ingrediente a editar, o los datos iniciales de uno nuevo (sin `_id`). */
    food: Partial<Food>;
    onClose: () => void;
}

type Numeric = 'kcal' | 'p' | 'c' | 'g' | 'unitWeight';

interface FoodForm {
    name: string;
    unit: FoodUnit;
    fodmap: Fodmap;
    photo: string | null;
    kcal: string;
    p: string;
    c: string;
    g: string;
    unitWeight: string;
}

const text = (v?: number | null) => v ? String(v) : '';

const FIELDS: [Exclude<Numeric, 'unitWeight'>, string][] = [['kcal', 'Calorías'], ['p', 'Proteína (g)'], ['c', 'Carbohidratos (g)'], ['g', 'Grasas (g)']];

export const FoodDrawer = ({food, onClose}: Props) => {
    const isNew = !food._id;
    const [f, setF] = useState<FoodForm>({
        name: food.name || '', unit: food.unit || 'g', fodmap: food.fodmap || 'ok', photo: food.photo || null,
        kcal: text(food.kcal), p: text(food.p), c: text(food.c), g: text(food.g), unitWeight: text(food.unitWeight),
    });
    const [uwTouched, setUwTouched] = useState(false);
    const save = useSaveFood();
    const set = (changes: Partial<FoodForm>) => setF(prev => ({...prev, ...changes}));

    const [macros, setMacros] = useState<{ loading: boolean, results: MacroResult[], msg: string, picked?: string }>({loading: false, results: [], msg: ''});
    /* Si el drawer se cierra (o se busca otra cosa) antes de que vuelva la búsqueda, se ignora la respuesta. */
    const macroToken = useRef(0);
    useEffect(() => () => {
        macroToken.current++;
    }, []);

    const runMacroSearch = async () => {
        const q = f.name.trim();
        if (!q) return setMacros({loading: false, results: [], msg: 'Escribí el nombre del ingrediente primero.'});
        const token = ++macroToken.current;
        setMacros({loading: true, results: [], msg: `Buscando valores de «${q}»…`});
        const {results, source, aiError} = await searchMacros(q);
        if (token !== macroToken.current) return;
        const aiNote = aiError ? `IA no disponible: ${aiError}. ` : '';
        if (results === null) return setMacros({loading: false, results: [], msg: aiNote + 'No pude conectar con Open Food Facts. Probá de nuevo en unos segundos.'});
        setMacros({
            loading: false, results,
            msg: aiNote + (!results.length
                ? `No encontré valores para «${q}». Probá con otro nombre o cargalos a mano.`
                : source === 'ai'
                    ? 'Valores cada 100 g estimados con IA (si se mide por unidad, se convierten con el peso de cada unidad). Son aproximados: si tenés la etiqueta, revisalos.'
                    : 'Valores cada 100 g según Open Food Facts (si se mide por unidad, se convierten con el peso de cada unidad). Tocá uno y revisalo con la etiqueta.'),
        });
    };
    /* Los resultados vienen cada 100 g: medido por unidad, se convierten con el
       peso de cada una (el cargado o el típico que sugiere la IA); sin ningún
       peso, el ingrediente pasa a medirse en gramos. */
    const pickMacros = (r: MacroResult) => {
        const w = f.unit === 'u' ? num(f.unitWeight) || r.unitWeight || 0 : 0;
        const k = w ? w / 100 : 1;
        const round = (v: number) => String(Math.round(v * k * 10) / 10);
        setMacros(m => ({...m, picked: r.id}));
        set({
            unit: f.unit === 'u' && !w ? 'g' : f.unit,
            unitWeight: f.unit === 'u' && w ? String(w) : f.unitWeight,
            kcal: String(Math.round(r.kcal * k)), p: round(r.p), c: round(r.c), g: round(r.g),
            photo: f.photo || r.img,
        });
    };

    const missingWeight = f.unit === 'u' && !num(f.unitWeight);
    const onSave = async () => {
        if (!f.name.trim()) return;
        if (missingWeight) return setUwTouched(true);
        const payload: Partial<FoodPayload> = {
            name: f.name.trim(), unit: f.unit, fodmap: f.fodmap, photo: f.photo,
            unitWeight: f.unit === 'u' ? num(f.unitWeight) : null,
            kcal: num(f.kcal), p: num(f.p), c: num(f.c), g: num(f.g),
        };
        await save.mutateAsync({id: food._id, food: payload});
        onClose();
    };

    return (
        <Drawer open onClose={onClose} title={isNew ? 'Nuevo ingrediente' : 'Editar ingrediente'} width={460}
                footer={<div className={'flex justify-end gap-[var(--consus-space-2)]'}>
                    <Button variant={'outline'} intent={'neutral'} onClick={onClose}>Cancelar</Button>
                    <Button intent={'brand'} loading={save.isPending} disabled={!f.name.trim()} onClick={onSave}>{isNew ? 'Crear ingrediente' : 'Guardar'}</Button>
                </div>}>
            <div className={'flex flex-col gap-[var(--consus-space-5)]'}>
                <div className={'flex items-center gap-[var(--consus-space-4)]'}>
                    <PhotoDrop label={'Foto del ingrediente'} onPhoto={photo => set({photo})}
                               className={'flex size-[112px] flex-shrink-0 cursor-pointer items-center justify-center rounded-[var(--consus-radius-lg)] border border-dashed border-line bg-surface-sunken text-center'}
                               style={f.photo ? {backgroundImage: `url("${f.photo}")`, backgroundSize: 'cover', backgroundPosition: 'center'} : undefined}>
                        {!f.photo && <Text size={'xxs'} color={'subtle'}>Arrastrá una foto acá</Text>}
                    </PhotoDrop>
                    <div className={'flex flex-col items-start gap-[var(--consus-space-2)]'}>
                        {f.photo && <Button size={'sm'} variant={'link'} intent={'danger'} onClick={() => set({photo: null})}>Quitar foto</Button>}
                        <Text size={'xxs'} color={'subtle'}>JPG o PNG. Se recorta en cuadrado.</Text>
                        <AiPhotoButton generate={f.name.trim() ? () => generateFoodPhoto(f.name.trim()) : null}
                                       missingHint={'Escribí el nombre del ingrediente primero.'} onPhoto={photo => set({photo})}/>
                    </div>
                </div>

                <PhotoSearch initialQuery={food.name || ''} fallbackQuery={f.name} selected={f.photo} onPick={photo => set({photo})} autoSearch={isNew}/>

                <Input label={'Nombre'} value={f.name} onTextChange={name => set({name})}/>
                <div className={'flex flex-wrap gap-[var(--consus-space-4)]'}>
                    <div className={'flex flex-col gap-[6px]'}>
                        <Text size={'xs'} weight={'semiBold'}>Se mide en</Text>
                        <SegmentedControl label={'Unidad'} size={'sm'} options={UNIT_OPTIONS} value={f.unit} onChange={unit => set({unit})}/>
                    </div>
                    <div className={'flex flex-col gap-[6px]'}>
                        <Text size={'xs'} weight={'semiBold'}>FODMAP</Text>
                        <SegmentedControl label={'FODMAP'} size={'sm'} value={f.fodmap} onChange={fodmap => set({fodmap})}
                                          options={(Object.keys(FOD) as Fodmap[]).map(k => ({value: k, label: FOD[k].label}))}/>
                    </div>
                </div>
                {f.unit === 'u' && (
                    <div className={'flex flex-col gap-[var(--consus-space-2)] rounded-[var(--consus-radius-lg)] bg-brand-soft p-[var(--consus-space-4)]'}>
                        <div className={'flex flex-wrap items-end gap-[var(--consus-space-3)]'}>
                            <div className={'w-[180px]'}>
                                <Input label={'Peso de cada unidad'} type={'number'} required value={f.unitWeight} placeholder={'Ej.: 50'}
                                       errorText={uwTouched && missingWeight ? 'Indicá cuánto pesa cada unidad' : undefined}
                                       onTextChange={unitWeight => {
                                           set({unitWeight});
                                           setUwTouched(true);
                                       }}/>
                            </div>
                            <Text size={'sm'} color={'muted'} className={'pb-[10px]'}>gramos por unidad</Text>
                        </div>
                        <Text size={'xxs'} color={'subtle'}>
                            {num(f.unitWeight)
                                ? `Con esto los valores por 100 g se convierten a ${f.unitWeight} g por unidad, y podés comparar porciones.`
                                : 'Ej.: un huevo ≈ 50 g, una banana ≈ 120 g, un scoop de whey ≈ 30 g.'}
                        </Text>
                    </div>
                )}

                <div className={'flex flex-col gap-[var(--consus-space-3)]'}>
                    <div className={'flex flex-wrap items-center justify-between gap-[var(--consus-space-2)]'}>
                        <Text size={'sm'} weight={'semiBold'}>Valores {perLabel({unit: f.unit, unitWeight: num(f.unitWeight)})}</Text>
                        <Button size={'sm'} variant={'outline'} intent={'brand'} loading={macros.loading} onClick={runMacroSearch}>Buscar macros en internet</Button>
                    </div>
                    {macros.results.length > 0 && (
                        <div className={'flex flex-col gap-[var(--consus-space-2)]'}>
                            {macros.results.map(r => (
                                <button key={r.id} type={'button'} onClick={() => pickMacros(r)}
                                        className={'flex cursor-pointer items-center gap-[var(--consus-space-3)] rounded-[var(--consus-radius-md)] bg-surface p-[var(--consus-space-2)] text-left hover:border-brand-line'}
                                        style={{border: macros.picked === r.id ? '2px solid var(--consus-border-brand)' : '1px solid var(--consus-border-default)'}}>
                                    <div className={'size-[40px] flex-shrink-0 rounded-[var(--consus-radius-sm)] bg-surface-sunken'}
                                         style={r.img ? {backgroundImage: `url("${r.img}")`, backgroundSize: 'cover', backgroundPosition: 'center'} : undefined}/>
                                    <div className={'flex min-w-0 flex-1 flex-col'}>
                                        <Text size={'xs'} weight={'semiBold'} truncate>{r.name}</Text>
                                        <Text size={'xxs'} color={'subtle'}>
                                            {fmt(r.kcal)} kcal · P {decimal(r.p)} · C {decimal(r.c)} · G {decimal(r.g)} g{r.unitWeight ? ` · 1 u ≈ ${r.unitWeight} g` : ''}
                                        </Text>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                    {macros.msg && <Text size={'xxs'} color={'subtle'}>{macros.msg}</Text>}
                    <div className={'grid grid-cols-2 gap-[var(--consus-space-3)]'}>
                        {FIELDS.map(([k, label]) => (
                            <Input key={k} label={label} type={'number'} value={f[k]} onTextChange={v => set({[k]: v} as Partial<FoodForm>)}/>
                        ))}
                    </div>
                </div>
            </div>
        </Drawer>
    );
};
