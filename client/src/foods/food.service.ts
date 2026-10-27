import {apiAxiosInstance} from "../core/axios";
import {Food, FoodPayload} from "./food.interface";

const baseUrl = '/foods';

export const FoodService = {
    all: async (): Promise<Food[]> => (await apiAxiosInstance.get(baseUrl)).data,
    create: async (food: Partial<FoodPayload>): Promise<Food> => (await apiAxiosInstance.post(baseUrl, food)).data.data,
    createMany: async (foods: Partial<FoodPayload>[]): Promise<Food[]> => (await apiAxiosInstance.post(`${baseUrl}/bulk`, foods)).data.data,
    update: async (id: string, food: Partial<FoodPayload>): Promise<Food> => (await apiAxiosInstance.patch(`${baseUrl}/${id}`, food)).data.data,
    remove: async (id: string) => (await apiAxiosInstance.delete(`${baseUrl}/${id}`)).data,
}
