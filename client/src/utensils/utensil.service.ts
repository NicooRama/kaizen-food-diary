import {apiAxiosInstance} from "../core/axios";
import {Utensil, UtensilPayload} from "./utensil.interface";

const baseUrl = '/utensils';

export const UtensilService = {
    all: async (): Promise<Utensil[]> => (await apiAxiosInstance.get(baseUrl)).data,
    create: async (utensil: UtensilPayload): Promise<Utensil> => (await apiAxiosInstance.post(baseUrl, utensil)).data.data,
    update: async (id: string, utensil: Partial<UtensilPayload>): Promise<Utensil> => (await apiAxiosInstance.patch(`${baseUrl}/${id}`, utensil)).data.data,
    remove: async (id: string) => (await apiAxiosInstance.delete(`${baseUrl}/${id}`)).data,
}
