/**
 * Recorta una imagen (data URL o URL) en cuadrado, a 320px, como JPEG.
 *
 * Se guarda como data URL en Mongo: a ese tamaño pesa unas decenas de KB, que es
 * nada al lado de lo que cuesta montar un storage aparte para fotos de comida.
 */
export const squarePhoto = (src: string): Promise<string> => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
        const size = 320;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const side = Math.min(img.width, img.height);
        canvas.getContext('2d')!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = reject;
    img.src = src;
});

/** Lee una foto elegida o arrastrada y la recorta con `squarePhoto`. */
export const readPhoto = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => squarePhoto(reader.result as string).then(resolve, reject);
    reader.onerror = reject;
    reader.readAsDataURL(file);
});

export const isImage = (file?: File | null): file is File => !!file && file.type.startsWith('image/');
