/**
 * Genera los íconos en public/ a partir de los SVG de esta carpeta:
 * - favicon.svg → favicon.svg y favicon.ico (16, 32 y 48 px)
 * - icon.svg / maskable.svg → los íconos de la PWA
 * Correr con `npm run icons` cada vez que cambie el logo.
 */
import {readFileSync, writeFileSync, copyFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {Resvg} from '@resvg/resvg-js';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const pub = (p) => here(`../public/${p}`);

const render = (src, size) => new Resvg(readFileSync(here(src), 'utf8'), {fitTo: {mode: 'width', value: size}}).render().asPng();

const png = (src, size, out) => {
    writeFileSync(pub(out), render(src, size));
    console.log(`${out} (${size}px)`);
};

/* Un .ico es un índice de imágenes; desde Vista cada una puede ser un PNG tal cual. */
const ico = (src, sizes, out) => {
    const images = sizes.map(size => render(src, size));
    const header = Buffer.alloc(6 + 16 * images.length);
    header.writeUInt16LE(1, 2);
    header.writeUInt16LE(images.length, 4);
    let offset = header.length;
    images.forEach((img, i) => {
        const entry = 6 + 16 * i;
        header.writeUInt8(sizes[i] % 256, entry);
        header.writeUInt8(sizes[i] % 256, entry + 1);
        header.writeUInt16LE(1, entry + 4);
        header.writeUInt16LE(32, entry + 6);
        header.writeUInt32LE(img.length, entry + 8);
        header.writeUInt32LE(offset, entry + 12);
        offset += img.length;
    });
    writeFileSync(pub(out), Buffer.concat([header, ...images]));
    console.log(`${out} (${sizes.join(', ')}px)`);
};

copyFileSync(here('favicon.svg'), pub('favicon.svg'));
ico('favicon.svg', [16, 32, 48], 'favicon.ico');
png('icon.svg', 192, 'pwa-192x192.png');
png('icon.svg', 512, 'pwa-512x512.png');
png('maskable.svg', 512, 'maskable-icon-512x512.png');
/* iOS no respeta la transparencia de las esquinas: usa la versión a sangre y redondea solo. */
png('maskable.svg', 180, 'apple-touch-icon-180x180.png');
