import {apiAxiosInstance} from "../core/axios";
import {Dish, DishPayload} from "./dish.interface";

const baseUrl = '/dishes';

export const DishService = {
    all: async (): Promise<Dish[]> => (await apiAxiosInstance.get(baseUrl)).data,
    create: async (dish: DishPayload): Promise<Dish> => (await apiAxiosInstance.post(baseUrl, dish)).data.data,
    update: async (id: string, dish: Partial<DishPayload>): Promise<Dish> => (await apiAxiosInstance.patch(`${baseUrl}/${id}`, dish)).data.data,
    remove: async (id: string) => (await apiAxiosInstance.delete(`${baseUrl}/${id}`)).data,
}
