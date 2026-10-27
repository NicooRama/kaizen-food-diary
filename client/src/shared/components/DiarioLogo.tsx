import {useId} from "react";

interface Props {
    /** Lado en px. */
    size?: number;
    className?: string;
}

/**
 * El logo: una hoja sobre un plato. Es el mismo dibujo que los íconos de
 * `client/icons/`: chico usa la versión simplificada del favicon (sin el borde
 * del plato ni las nervaduras, que a 32 px se vuelven ruido) y grande la de la PWA.
 */
export const DiarioLogo = ({size = 32, className}: Props) => {
    const gradient = useId();
    const detailed = size >= 64;
    return (
        <svg width={size} height={size} viewBox={'0 0 512 512'} aria-hidden className={className} style={{flexShrink: 0}}>
            {detailed ? <>
                <defs>
                    <linearGradient id={gradient} x1={0} y1={0} x2={0} y2={1}>
                        <stop offset={0} stopColor={'#38ab68'}/>
                        <stop offset={1} stopColor={'#25834c'}/>
                    </linearGradient>
                </defs>
                <rect width={512} height={512} rx={112} fill={`url(#${gradient})`}/>
                <circle cx={256} cy={256} r={160} fill={'#fff'}/>
                <circle cx={256} cy={256} r={118} fill={'none'} stroke={'#d6ecdd'} strokeWidth={10}/>
                <g transform={'rotate(20 256 256)'}>
                    <path d={'M256 352 L256 372'} stroke={'#2f9a5b'} strokeWidth={14} strokeLinecap={'round'}/>
                    <path d={'M256 352 C198 318 192 214 256 150 C320 214 314 318 256 352 Z'} fill={'#2f9a5b'}/>
                    <path d={'M256 336 L256 190'} stroke={'#fff'} strokeWidth={9} strokeLinecap={'round'}/>
                    <path d={'M256 290 L226 262 M256 250 L284 222'} stroke={'#fff'} strokeWidth={7} strokeLinecap={'round'}/>
                </g>
            </> : <>
                <rect width={512} height={512} rx={120} fill={'#2f9a5b'}/>
                <circle cx={256} cy={256} r={196} fill={'#fff'}/>
                <g transform={'rotate(20 256 256)'}>
                    <path d={'M256 388 L256 418'} stroke={'#2f9a5b'} strokeWidth={26} strokeLinecap={'round'}/>
                    <path d={'M256 388 C138 340 136 186 256 96 C376 186 374 340 256 388 Z'} fill={'#2f9a5b'}/>
                    <path d={'M256 366 L256 160'} stroke={'#fff'} strokeWidth={18} strokeLinecap={'round'}/>
                </g>
            </>}
        </svg>
    );
};
