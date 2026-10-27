import {Response} from "express";
import {LoggedRequest} from "@consus/node-core";
import {config} from "../core/config";
import {logger} from "../core/logger";

/**
 * Estima los valores nutricionales de un ingrediente con OpenAI. Pasa por el
 * server porque la clave no puede viajar al navegador.
 *
 * Devuelve hasta 5 variantes (crudo/cocido, marcas conocidas, etc.), siempre
 * cada 100 g o 100 ml, más el peso típico de una unidad cuando tiene sentido.
 */

const PROMPT = `Sos un nutricionista. Te paso el nombre de un alimento o producto (puede tener marca, venir en español rioplatense o tener errores de tipeo).
Devolvé entre 1 y 5 variantes razonables de ese alimento con sus valores nutricionales cada 100 g (o 100 ml si es líquido), tomados de tablas de referencia (USDA, tablas argentinas/españolas) o de la etiqueta del producto si es de marca.
- La primera variante tiene que ser la interpretación más probable.
- Si el estado cambia mucho los valores (crudo/cocido, seco/hidratado), incluí ambos y aclaralo en el nombre.
- Nombres cortos en español, ej.: «Arroz blanco cocido», «Yogur Ser descremado».
- unitWeight: peso en gramos de una unidad típica (un huevo, una banana, una feta, un scoop) o null si no se cuenta por unidades.
- Los valores tienen que ser coherentes: kcal ≈ 4·P + 4·C + 9·G.
- Si el texto no es un alimento, devolvé una lista vacía.`;

const SCHEMA = {
    type: 'object',
    additionalProperties: false,
    required: ['results'],
    properties: {
        results: {
            type: 'array',
            items: {
                type: 'object',
                additionalProperties: false,
                required: ['name', 'kcal', 'p', 'c', 'g', 'unitWeight'],
                properties: {
                    name: {type: 'string'},
                    kcal: {type: 'number'},
                    p: {type: 'number'},
                    c: {type: 'number'},
                    g: {type: 'number'},
                    unitWeight: {type: ['number', 'null']},
                },
            },
        },
    },
};

const r1 = (v: unknown) => Math.max(0, Math.round((Number(v) || 0) * 10) / 10);

export const searchMacros = async (req: LoggedRequest, res: Response) => {
    const q = String(req.query.q || '').trim().slice(0, 120);
    if (!q) return res.status(400).json({message: 'Falta el texto a buscar'});
    if (!config.openAi.apiKey) return res.status(503).json({message: 'La búsqueda con IA no está configurada'});

    try {
        const resp = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', Authorization: 'Bearer ' + config.openAi.apiKey},
            body: JSON.stringify({
                model: config.openAi.model,
                temperature: 0.2,
                messages: [{role: 'system', content: PROMPT}, {role: 'user', content: q}],
                response_format: {type: 'json_schema', json_schema: {name: 'macros', strict: true, schema: SCHEMA}},
            }),
            signal: AbortSignal.timeout(20000),
        });
        const json: any = await resp.json();
        if (!resp.ok) throw new Error(json?.error?.message || String(resp.status));
        const parsed = JSON.parse(json.choices?.[0]?.message?.content || '{}');
        const results = (parsed.results || [])
            .filter((r: any) => r?.name)
            .slice(0, 5)
            .map((r: any, i: number) => ({
                id: 'ai-' + i,
                name: String(r.name),
                img: null,
                kcal: Math.round(Number(r.kcal) || 0),
                p: r1(r.p), c: r1(r.c), g: r1(r.g),
                unitWeight: r.unitWeight ? Math.round(r.unitWeight) : null,
            }));
        res.json(results);
    } catch (e: any) {
        logger.error('OpenAI falló', {req, error: e});
        res.status(502).json({message: 'No se pudo estimar los valores'});
    }
};
