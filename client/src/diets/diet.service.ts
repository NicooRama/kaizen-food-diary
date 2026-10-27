import {apiAxiosInstance} from "../core/axios";
import {Diet, DietPayload} from "./diet.interface";

const baseUrl = '/diets';

export const DietService = {
    all: async (): Promise<Diet[]> => (await apiAxiosInstance.get(baseUrl)).data,
    create: async (diet: DietPayload): Promise<Diet> => (await apiAxiosInstance.post(baseUrl, diet)).data.data,
    update: async (id: string, diet: Partial<DietPayload>): Promise<Diet> => (await apiAxiosInstance.patch(`${baseUrl}/${id}`, diet)).data.data,
    remove: async (id: string) => (await apiAxiosInstance.delete(`${baseUrl}/${id}`)).data,
}

/* Lo que el server acepta en un PATCH: sin `_id`, `userId` ni timestamps. */
export const toDietPayload = (d: Diet): DietPayload => ({
    name: d.name,
    objective: d.objective || '',
    goals: d.goals,
    meals: d.meals.map(m => ({key: m.key, name: m.name, time: m.time, target: m.target, intent: m.intent, options: m.options})),
    training: d.training || {},
    notes: d.notes || '',
});
