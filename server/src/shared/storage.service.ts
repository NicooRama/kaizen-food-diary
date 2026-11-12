import {config} from "../core/config";

/**
 * Cliente de consus-storage (storageapi), el mismo servicio de archivos que usa
 * stockear. Las fotos se suben ahí y en Mongo queda solo el link.
 */

const ROOT = 'FoodDiary';

export const storageFolders = {
    foods: `${ROOT}/Foods`,
    dishes: `${ROOT}/Dishes`,
    vegetables: `${ROOT}/Vegetables`,
    utensils: `${ROOT}/Utensils`,
};

const post = async (path: string, body: object) => {
    const resp = await fetch(config.storageApi.url + path, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', 'x-api-key': config.storageApi.apiKey as string},
        body: JSON.stringify(body),
    });
    const json: any = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(json?.message || `consus-storage respondió ${resp.status}`);
    return json;
};

const createFolder = (name: string, path: string) => post('/api/storage/folders', {name, path});

/* Las carpetas se crean una sola vez por proceso; crear una que ya existe no falla. */
let foldersReady: Promise<unknown> | null = null;
const ensureFolders = () => {
    foldersReady ??= createFolder(ROOT, '')
        .then(() => Promise.all(Object.values(storageFolders).map(f => createFolder(f.split('/')[1], ROOT))))
        .catch(e => {
            foldersReady = null;
            throw e;
        });
    return foldersReady;
};

const isDataUrl = (photo: string) => photo.startsWith('data:');

/**
 * Sube una foto (data URL o link externo) y devuelve el link de consus-storage.
 * El archivo se llama como el documento, igual que en stockear.
 */
const uploadPhoto = async (name: string, photo: string, path: string): Promise<string> => {
    await ensureFolders();
    const response = isDataUrl(photo)
        ? await post('/api/storage/files/base64', {name, data: photo, path})
        : await post('/api/storage/files', {name, url: photo, path});
    if (!response?.previewLink) throw new Error('consus-storage no devolvió el link');
    return response.previewLink;
};

export const storageService = {
    isConfigured: () => !!(config.storageApi.url && config.storageApi.apiKey),
    uploadPhoto,
};
