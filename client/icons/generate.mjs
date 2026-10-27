/**
 * Genera los íconos de la PWA en public/ a partir de icon.svg y maskable.svg.
 * Correr con `npm run icons` cada vez que cambie el logo.
 */
import {readFileSync, writeFileSync, copyFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {Resvg} from '@resvg/resvg-js';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const pub = (p) => here(`../public/${p}`);

const png = (src, size, out) => {
    const svg = readFileSync(here(src), 'utf8');
    const img = new Resvg(svg, {fitTo: {mode: 'width', value: size}}).render().asPng();
    writeFileSync(pub(out), img);
    console.log(`${out} (${size}px)`);
};

copyFileSync(here('icon.svg'), pub('favicon.svg'));
png('icon.svg', 192, 'pwa-192x192.png');
png('icon.svg', 512, 'pwa-512x512.png');
png('maskable.svg', 512, 'maskable-icon-512x512.png');
/* iOS no respeta la transparencia de las esquinas: usa la versión a sangre y redondea solo. */
png('maskable.svg', 180, 'apple-touch-icon-180x180.png');
