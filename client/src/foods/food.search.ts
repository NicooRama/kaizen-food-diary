/**
 * Búsquedas en internet para completar un ingrediente: valores nutricionales
 * estimados con IA (OpenAI) o, si no está disponible, de Open Food Facts; y fotos
 * en Google Imágenes (SerpApi).
 *
 * Open Food Facts va directo desde el navegador (acepta CORS y no pide clave).
 * La IA y las fotos pasan por el server porque piden una clave secreta.
 */

import {apiAxiosInstance} from "../core/axios";

export interface MacroResult {
    id: string;
    name: string;
    img: string | null;
    kcal: number;
    p: number;
    c: number;
    g: number;
    /** Peso típico de una unidad en gramos, cuando la IA lo conoce. */
    unitWeight?: number | null;
}

export type MacroSource = 'ai' | 'off';

export interface PhotoResult {
    thumb: string;
    title: string;
}

const OFF_FIELDS = 'code,product_name,product_name_es,brands,nutriments,image_front_small_url';

const r1 = (v: unknown) => Math.round((Number(v) || 0) * 10) / 10;

const normalizeProducts = (list: any[] | undefined): MacroResult[] => (list || [])
    .filter(p => p?.nutriments && (p.nutriments['energy-kcal_100g'] != null || p.nutriments.energy_100g != null) && (p.product_name_es || p.product_name))
    .map(p => {
        const n = p.nutriments;
        const kcal = n['energy-kcal_100g'] != null ? n['energy-kcal_100g'] : n.energy_100g / 4.184;
        const brand = Array.isArray(p.brands) ? p.brands[0] : (p.brands || '').split(',')[0];
        return {
            id: p.code,
            name: (p.product_name_es || p.product_name) + (brand ? ' · ' + brand : ''),
            img: p.image_front_small_url || null,
            kcal: Math.round(kcal), p: r1(n.proteins_100g), c: r1(n.carbohydrates_100g), g: r1(n.fat_100g),
        };
    })
    .slice(0, 5);

/**
 * Valores cada 100 g. Prueba tres endpoints de Open Food Facts en orden porque
 * cualquiera de ellos puede estar caído o lento; cada uno con un reintento.
 * Devuelve `null` si no se pudo conectar con ninguno (distinto de "no hay resultados").
 */
const searchMacrosOff = async (q: string): Promise<MacroResult[] | null> => {
    const eq = encodeURIComponent(q);
    const sources = [
        {u: `https://search.openfoodfacts.org/search?page_size=15&fields=${OFF_FIELDS}&q=${eq}`, key: 'hits'},
        {u: `https://world.openfoodfacts.org/api/v2/search?page_size=15&sort_by=unique_scans_n&fields=${OFF_FIELDS}&search_terms=${eq}`, key: 'products'},
        {u: `https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&action=process&json=1&page_size=15&fields=${OFF_FIELDS}&search_terms=${eq}`, key: 'products'},
    ];
    let reached = false;
    for (const src of sources) {
        for (let attempt = 0; attempt < 2; attempt++) {
            try {
                const resp = await fetch(src.u);
                if (!resp.ok) throw new Error(String(resp.status));
                const json = await resp.json();
                reached = true;
                const results = normalizeProducts(json[src.key]);
                if (results.length) return results;
                break;
            } catch {
                if (attempt === 0) await new Promise(r => setTimeout(r, 700));
            }
        }
    }
    return reached ? [] : null;
};

/**
 * Primero le pregunta a la IA (vía server); si no está configurada o falla, cae
 * a Open Food Facts. `results` es `null` si no se pudo conectar con ninguna;
 * `aiError` dice por qué no respondió la IA, para no caer en silencio.
 */
export const searchMacros = async (q: string): Promise<{ results: MacroResult[] | null, source: MacroSource, aiError?: string }> => {
    let aiError: string | undefined;
    try {
        const results = (await apiAxiosInstance.get<MacroResult[]>('/foods/macros', {params: {q}})).data;
        if (results.length) return {results, source: 'ai'};
    } catch (e: any) {
        aiError = e?.response?.data?.message || 'No pude conectar con el servidor';
    }
    return {results: await searchMacrosOff(q), source: 'off', aiError};
};

/** Google Imágenes vía SerpApi. Pasa por el server, que es quien tiene la clave. */
export const searchPhotos = async (q: string): Promise<PhotoResult[]> => {
    try {
        return (await apiAxiosInstance.get<PhotoResult[]>('/foods/photos', {params: {q}})).data;
    } catch {
        // Sin fotos: el mensaje lo arma quien llama.
        return [];
    }
};
