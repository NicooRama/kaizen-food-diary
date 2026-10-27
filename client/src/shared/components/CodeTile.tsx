import {CSSProperties, ReactNode} from "react";
import clsx from "clsx";
import {photoStyle, tint} from "../intent.utils";

interface Props {
    /** Lo que se lee cuando no hay foto: el código del plato ("D1"). */
    code?: string;
    photo?: string | null;
    intent: string;
    /** Lado en px. */
    size?: number;
    fontSize?: number;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
}

/**
 * El mosaico de un plato: la foto si hay, si no el código sobre el color de su
 * comida. Es lo que permite reconocer "el A1" de un vistazo en el timeline, las
 * opciones y la grilla de platos.
 */
export const CodeTile = ({code, photo, intent, size, fontSize = 13, className, style, children}: Props) => {
    const t = tint(intent);
    return (
        <div aria-hidden={!children}
             className={clsx('flex flex-shrink-0 items-center justify-center rounded-[var(--consus-radius-md)]', className)}
             style={{background: t.bg, ...(size ? {width: size, height: size} : {}), ...photoStyle(photo), ...style}}>
            {!photo && code && (
                <span style={{fontSize, fontWeight: 700, color: t.fg, letterSpacing: '-0.02em'}}>{code}</span>
            )}
            {children}
        </div>
    );
};
