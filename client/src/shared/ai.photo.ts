import {apiAxiosInstance} from "../core/axios";
import {FoodUnit} from "../foods/food.interface";
import {squarePhoto} from "./photo.utils";

/**
 * Fotos generadas con IA (OpenAI) por el server, que es quien tiene la clave.
 * Llegan grandes y se recortan a 320px como cualquier otra foto.
 */

export interface AiDishItem {
    name: string;
    qty: number;
    unit: FoodUnit;
}

const generate = async (url: string, body: object): Promise<string> =>
    squarePhoto((await apiAxiosInstance.post<{ photo: string }>(url, body)).data.photo);

export const generateFoodPhoto = (name: string) => generate('/foods/photo-ai', {name});

export const generateDishPhoto = (name: string, items: AiDishItem[]) => generate('/dishes/photo-ai', {name, items});
