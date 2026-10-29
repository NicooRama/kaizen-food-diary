import {apiAxiosInstance} from "../core/axios";
import {Vegetable, VegetablePayload} from "./vegetable.interface";

const baseUrl = '/vegetables';

export const VegetableService = {
    all: async (): Promise<Vegetable[]> => (await apiAxiosInstance.get(baseUrl)).data,
    create: async (vegetable: VegetablePayload): Promise<Vegetable> => (await apiAxiosInstance.post(baseUrl, vegetable)).data.data,
    update: async (id: string, vegetable: Partial<VegetablePayload>): Promise<Vegetable> => (await apiAxiosInstance.patch(`${baseUrl}/${id}`, vegetable)).data.data,
    remove: async (id: string) => (await apiAxiosInstance.delete(`${baseUrl}/${id}`)).data,
}
