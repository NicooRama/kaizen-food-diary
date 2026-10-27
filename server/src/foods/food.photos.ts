import {Response} from "express";
import {LoggedRequest} from "@consus/node-core";
import {config} from "../core/config";
import {logger} from "../core/logger";

/**
 * Busca fotos de un ingrediente en Google Imágenes vía SerpApi. Pasa por el
 * server porque SerpApi no acepta CORS y la clave no puede viajar al navegador.
 */
export const searchPhotos = async (req: LoggedRequest, res: Response) => {
    const q = String(req.query.q || '').trim();
    if (!q) return res.status(400).json({message: 'Falta el texto a buscar'});
    if (!config.serpApiKey) return res.status(503).json({message: 'La búsqueda de fotos no está configurada'});

    const url = 'https://serpapi.com/search.json?engine=google_images&hl=es&safe=active&q='
        + encodeURIComponent(q) + '&api_key=' + config.serpApiKey;
    try {
        const resp = await fetch(url);
        const json: any = await resp.json();
        if (!resp.ok || json.error) throw new Error(json.error || String(resp.status));
        const results = (json.images_results || [])
            .filter((r: any) => r.thumbnail)
            .slice(0, 5)
            .map((r: any) => ({thumb: r.thumbnail, title: r.title || q}));
        res.json(results);
    } catch (e: any) {
        logger.error('SerpApi falló', {req, error: e});
        res.status(502).json({message: 'No se pudo buscar fotos'});
    }
};
