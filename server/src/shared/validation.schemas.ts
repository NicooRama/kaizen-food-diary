import Joi from "joi";

/* Fechas y horas viajan como texto local ("2026-10-24", "14:30") y no como
   Date: un registro es "lo que comí el martes", no un instante UTC. Guardarlo
   como Date haría que la cena de las 23:30 cambie de día según la zona. */
export const dateSchema = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/);
export const timeSchema = Joi.string().pattern(/^\d{2}:\d{2}$/);

export const objectIdSchema = Joi.string().hex().length(24);

export const itemSchema = Joi.object({
    foodId: objectIdSchema.required(),
    qty: Joi.number().min(0).max(100000).required(),
});

/* Las fotos se guardan como data URL ya recortada a 320px en el cliente, o como
   la URL de una imagen (Open Food Facts, Google Imágenes, consus-storage).
   Cualquier otra cosa no es una foto. */
export const photoSchema = Joi.alternatives(
    Joi.string().max(600000).pattern(/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/),
    Joi.string().max(2000).uri({scheme: ['http', 'https']}),
).allow(null, '');
