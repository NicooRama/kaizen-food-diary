import {useEffect, useRef, useState} from "react";
import {SearchField, Text} from "@consus/react-ui";
import {PhotoResult, searchPhotos} from "../../foods/food.search";
import {fullWidthSearch} from "../intent.utils";

interface Props {
    /** Texto con el que arranca el buscador. */
    initialQuery: string;
    /** Qué buscar si se envía el buscador vacío (el nombre actual del formulario). */
    fallbackQuery: string;
    /** La foto elegida, para marcarla entre los resultados. */
    selected: string | null;
    onPick: (photo: string) => void;
    /** Buscar `initialQuery` apenas se monta. */
    autoSearch?: boolean;
    placeholder?: string;
}

/** "Buscar foto en internet": las primeras 5 imágenes de Google Imágenes, para tocar una y usarla. */
export const PhotoSearch = ({initialQuery, fallbackQuery, selected, onPick, autoSearch, placeholder = 'Nombre del producto…'}: Props) => {
    const [q, setQ] = useState(initialQuery);
    const [photos, setPhotos] = useState<{ loading: boolean, results: PhotoResult[], msg: string }>({loading: false, results: [], msg: 'Tocá «Buscar foto» para ver las primeras 5 imágenes que coinciden.'});
    /* Si el drawer se cierra (o se busca otra cosa) antes de que vuelva la búsqueda, se ignora la respuesta. */
    const token = useRef(0);
    useEffect(() => () => {
        token.current++;
    }, []);

    const run = async (query: string) => {
        query = query.trim();
        if (!query) return;
        const mine = ++token.current;
        setPhotos({loading: true, results: [], msg: `Buscando fotos de «${query}»…`});
        const results = await searchPhotos(query);
        if (mine !== token.current) return;
        setPhotos({loading: false, results, msg: results.length ? 'Tocá una foto para usarla. Fuente: Google Imágenes.' : `No encontré fotos para «${query}». Probá con otro nombre o en inglés.`});
    };
    useEffect(() => {
        if (autoSearch && initialQuery) run(initialQuery);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className={'flex flex-col gap-[var(--consus-space-3)] rounded-[var(--consus-radius-lg)] bg-surface-sunken p-[var(--consus-space-4)]'}>
            <Text size={'sm'} weight={'semiBold'}>Buscar foto en internet</Text>
            <SearchField value={q} onChange={setQ} onSubmit={() => run(q || fallbackQuery)} submitLabel={'Buscar foto'}
                         loading={photos.loading} placeholder={placeholder} aria-label={'Buscar foto'} className={fullWidthSearch}/>
            {photos.results.length > 0 && (
                <div className={'grid grid-cols-5 gap-[var(--consus-space-2)]'}>
                    {photos.results.map(ph => (
                        <button key={ph.thumb} type={'button'} title={ph.title} aria-label={'Usar foto ' + ph.title}
                                onClick={() => onPick(ph.thumb)}
                                className={'aspect-square cursor-pointer rounded-[var(--consus-radius-md)] bg-surface hover:border-brand-line'}
                                style={{backgroundImage: `url("${ph.thumb}")`, backgroundSize: 'cover', backgroundPosition: 'center',
                                    border: selected === ph.thumb ? '3px solid var(--consus-border-brand)' : '1px solid var(--consus-border-default)'}}/>
                    ))}
                </div>
            )}
            <Text size={'xxs'} color={'subtle'}>{photos.msg}</Text>
        </div>
    );
};
