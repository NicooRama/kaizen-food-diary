import {EntryModel} from "./entry.model";
import {Entry} from "./entry.interface";
import {EXTRA_OCCASION} from "../shared/meal.constants";

type EntryData = Omit<Entry, '_id' | 'userId'>;

/**
 * Cada comida del plan se registra una sola vez por día: registrar el almuerzo
 * de nuevo reemplaza al anterior en vez de sumar un segundo almuerzo. Lo de
 * fuera del plan (`extra`) sí se acumula — puede haber varios picoteos.
 */
const clearSlot = (userId: string, data: EntryData, keepId?: string) => {
    if (data.occ === EXTRA_OCCASION) return Promise.resolve();
    return EntryModel.deleteMany({
        userId,
        date: data.date,
        occ: data.occ,
        ...(keepId ? {_id: {$ne: keepId}} : {}),
    });
};

export const EntryService = {
    create: async (userId: string, data: EntryData) => {
        await clearSlot(userId, data);
        const created = await new EntryModel({...data, userId}).save();
        return created.toObject({versionKey: false});
    },

    update: async (userId: string, id: string, data: EntryData) => {
        await clearSlot(userId, data, id);
        return EntryModel.findOneAndUpdate({_id: id, userId}, {$set: data}, {new: true}).select('-__v').lean();
    },
};
