import {apiAxiosInstance} from "../core/axios";
import {Profile} from "./profile.interface";

const baseUrl = '/profile';

export const ProfileService = {
    find: async (): Promise<Profile> => (await apiAxiosInstance.get(baseUrl)).data,
    save: async (changes: Partial<Profile>): Promise<Profile> => (await apiAxiosInstance.patch(baseUrl, changes)).data.data,
    loadSamplePlan: async () => (await apiAxiosInstance.post('/seed/sample-plan')).data,
}
