import {DragEvent, ReactNode, useRef} from "react";
import {isImage, readPhoto} from "../photo.utils";
import {NotifierService} from "../notifier.service";

interface Props {
    onPhoto: (dataUrl: string) => void;
    className?: string;
    style?: React.CSSProperties;
    children?: ReactNode;
    label: string;
}

/* Zona de foto: se toca para elegir un archivo o se arrastra una imagen encima. */
export const PhotoDrop = ({onPhoto, className, style, children, label}: Props) => {
    const input = useRef<HTMLInputElement>(null);
    const take = (file?: File | null) => {
        if (!isImage(file)) return;
        readPhoto(file).then(onPhoto).catch(() => NotifierService.showError('No se pudo leer la foto'));
    };
    return (
        <>
            <button type={'button'} aria-label={label} className={className} style={style}
                    onClick={() => input.current?.click()}
                    onDragOver={(e: DragEvent) => e.preventDefault()}
                    onDrop={(e: DragEvent) => {
                        e.preventDefault();
                        take(e.dataTransfer.files?.[0]);
                    }}>
                {children}
            </button>
            <input ref={input} type={'file'} accept={'image/*'} className={'hidden'}
                   onChange={e => {
                       take(e.target.files?.[0]);
                       e.target.value = '';
                   }}/>
        </>
    );
};

