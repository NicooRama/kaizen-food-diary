import {useEffect, useRef, useState} from "react";
import {Button, Text} from "@consus/react-ui";

interface Props {
    /** Genera la foto; `null` cuando todavía falta algo para poder pedirla. */
    generate: (() => Promise<string>) | null;
    /** Qué falta cuando `generate` es `null`. */
    missingHint: string;
    onPhoto: (photo: string) => void;
}

/** "Generar foto con IA": tarda unos segundos, así que muestra en qué anda. */
export const AiPhotoButton = ({generate, missingHint, onPhoto}: Props) => {
    const [state, setState] = useState<{ loading: boolean, msg: string }>({loading: false, msg: ''});
    /* Si el drawer se cierra antes de que vuelva la foto, se ignora. */
    const token = useRef(0);
    useEffect(() => () => {
        token.current++;
    }, []);

    const run = async () => {
        if (!generate) return setState({loading: false, msg: missingHint});
        const mine = ++token.current;
        setState({loading: true, msg: 'Generando la foto… puede tardar hasta un minuto.'});
        try {
            const photo = await generate();
            if (mine !== token.current) return;
            onPhoto(photo);
            setState({loading: false, msg: 'Foto generada con IA. Si no te convence, generá otra.'});
        } catch (e: any) {
            if (mine !== token.current) return;
            setState({loading: false, msg: e?.response?.data?.message || 'No se pudo generar la foto. Probá de nuevo.'});
        }
    };

    return (
        <div className={'flex flex-col items-start gap-[var(--consus-space-1)]'}>
            <Button size={'sm'} variant={'outline'} intent={'brand'} loading={state.loading} onClick={run}>Generar foto con IA</Button>
            {state.msg && <Text size={'xxs'} color={'subtle'}>{state.msg}</Text>}
        </div>
    );
};
