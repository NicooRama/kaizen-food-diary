import {CSSProperties} from "react";

export type Intent = 'brand' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

/* El trío de colores de un intent, para los mosaicos y puntos que se pintan a
   mano (la librería no tiene un "mosaico de código" propio). */
export const tint = (intent: string) => ({
    bg: `var(--consus-bg-${intent}-soft)`,
    fg: `var(--consus-fg-${intent})`,
    solid: `var(--consus-bg-${intent}-solid)`,
});

/* La foto de algo como fondo, o nada. */
export const photoStyle = (photo?: string | null): CSSProperties =>
    photo ? {backgroundImage: `url("${photo}")`, backgroundSize: 'cover', backgroundPosition: 'center'} : {};

/* Un `SearchField` con botón que ocupa todo el renglón: el campo crece y el
   botón queda al lado. Con `width="100%"` el campo se lleva el renglón entero y
   el botón cae abajo. */
export const fullWidthSearch = 'w-full flex-nowrap [&>div]:flex-1! [&>div]:w-auto!';
