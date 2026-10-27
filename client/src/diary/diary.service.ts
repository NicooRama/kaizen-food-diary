import {apiAxiosInstance} from "../core/axios";
import {Day, DayChanges, DiaryEvent, DiaryRange, Entry, EntryPayload, EventPayload} from "./diary.interface";

export const DiaryService = {
    range: async (from: string, to: string): Promise<DiaryRange> =>
        (await apiAxiosInstance.get('/diary', {params: {from, to}})).data,

    saveEntry: async ({id, entry}: { id?: string, entry: EntryPayload }): Promise<Entry> => id
        ? (await apiAxiosInstance.put(`/entries/${id}`, entry)).data.data
        : (await apiAxiosInstance.post('/entries', entry)).data.data,
    removeEntry: async (id: string) => (await apiAxiosInstance.delete(`/entries/${id}`)).data,

    weights: async (): Promise<DiaryEvent[]> => (await apiAxiosInstance.get('/events/weights')).data,
    saveEvent: async ({id, event}: { id?: string, event: EventPayload }): Promise<DiaryEvent> => id
        ? (await apiAxiosInstance.patch(`/events/${id}`, event)).data.data
        : (await apiAxiosInstance.post('/events', event)).data.data,
    removeEvent: async (id: string) => (await apiAxiosInstance.delete(`/events/${id}`)).data,

    saveDay: async ({date, changes}: { date: string, changes: DayChanges }): Promise<Day> =>
        (await apiAxiosInstance.patch(`/days/${date}`, changes)).data,
}
