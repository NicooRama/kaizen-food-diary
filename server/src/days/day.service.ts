import {DayModel} from "./day.model";
import {DayChanges} from "./day.interface";

/**
 * Guarda los cambios de un día campo por campo.
 *
 * `habits` y `overrides` se escriben con paths punteados (`habits.cena`) y no
 * reemplazando el objeto: tildar un hábito mientras la nota se autoguarda no
 * tiene que pisar lo que mandó el otro pedido.
 */
export const saveDay = (userId: string, date: string, changes: DayChanges) => {
    const $set: Record<string, unknown> = {};
    const $unset: Record<string, ''> = {};
    if (changes.note !== undefined) $set.note = changes.note;
    Object.entries(changes.habits || {}).forEach(([key, value]) => {
        $set[`habits.${key}`] = value;
    });
    Object.entries(changes.overrides || {}).forEach(([key, value]) => {
        if (value === null) $unset[`overrides.${key}`] = '';
        else $set[`overrides.${key}`] = value;
    });
    return DayModel.findOneAndUpdate(
        {userId, date},
        {$set, ...(Object.keys($unset).length ? {$unset} : {}), $setOnInsert: {userId, date}},
        {new: true, upsert: true}
    ).select('-_id -__v -createdAt -updatedAt').lean();
};
