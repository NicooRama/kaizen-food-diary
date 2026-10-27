import Joi from "joi";
import {Response} from "express";
import {LoggedRequest} from "@consus/node-core";
import {config} from "../core/config";
import {logger} from "../core/logger";

/**
 * Genera la foto de un ingrediente o de un plato con OpenAI. Pasa por el server
 * porque la clave no puede viajar al navegador.
 *
 * Devuelve un data URL JPEG grande: el cliente lo recorta a 320px antes de
 * guardarlo, igual que una foto subida a mano.
 */

const STYLE = 'Realistic food photography, natural daylight, soft shadows, appetizing, square framing, no text, no labels, no logos, no people, no hands.';

export const foodPhotoValidationSchema = Joi.object({
    name: Joi.string().trim().max(120).required(),
});

export const dishPhotoValidationSchema = Joi.object({
    name: Joi.string().trim().max(120).allow(''),
    items: Joi.array().max(40).items(Joi.object({
        name: Joi.string().trim().max(120).required(),
        qty: Joi.number().min(0).required(),
        unit: Joi.string().valid('g', 'ml', 'u').required(),
    })).min(1).required(),
});

const foodPrompt = (name: string) =>
    `A single food ingredient: "${name}" (the name is in Spanish). Show only that ingredient, as it is usually bought or prepared, `
    + `centered on a plain light neutral background, 3/4 view. ${STYLE}`;

const dishPrompt = (name: string, items: { name: string, qty: number, unit: string }[]) =>
    `A home-cooked dish${name ? ` called "${name}"` : ''} (names are in Spanish), served on a plate on a wooden table, 45-degree view. `
    + `It is made with exactly these ingredients, visible in these proportions: `
    + items.map(i => `${i.qty} ${i.unit === 'u' ? (i.qty === 1 ? 'unit' : 'units') : i.unit} of ${i.name}`).join('; ')
    + `. Do not add other ingredients or garnishes. ${STYLE}`;

const generate = async (req: LoggedRequest, res: Response, prompt: string) => {
    if (!config.openAi.apiKey) return res.status(503).json({message: 'La generación de fotos con IA no está configurada'});
    try {
        const resp = await fetch('https://api.openai.com/v1/images/generations', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', Authorization: 'Bearer ' + config.openAi.apiKey},
            body: JSON.stringify({
                model: config.openAi.imageModel,
                prompt,
                size: '1024x1024',
                quality: 'low',
                output_format: 'jpeg',
                n: 1,
            }),
            signal: AbortSignal.timeout(90000),
        });
        const json: any = await resp.json();
        if (!resp.ok) throw new Error(json?.error?.message || String(resp.status));
        const b64 = json.data?.[0]?.b64_json;
        if (!b64) throw new Error('OpenAI no devolvió imagen');
        res.json({photo: 'data:image/jpeg;base64,' + b64});
    } catch (e: any) {
        logger.error('OpenAI (imagen) falló', {req, error: e});
        res.status(502).json({message: 'No se pudo generar la foto'});
    }
};

export const generateFoodPhoto = (req: LoggedRequest, res: Response) => generate(req, res, foodPrompt(req.body.name));

export const generateDishPhoto = (req: LoggedRequest, res: Response) => generate(req, res, dishPrompt(req.body.name || '', req.body.items));
