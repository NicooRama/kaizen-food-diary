import {constants} from "http2";
import {ApiError} from "@consus/node-core";
import {DietModel} from "./diet.model";
import {ProfileModel} from "../profile/profile.model";
import {dietMessages} from "./diet.messages";

/**
 * Borra una dieta. Si era la activa, pasa a serlo la más vieja que quede: sin
 * dieta activa no hay objetivos contra los que medir el día.
 */
export const removeDiet = async (userId: string, dietId: string) => {
    const count = await DietModel.countDocuments({userId});
    if (count <= 1) {
        throw new ApiError(constants.HTTP_STATUS_CONFLICT, 'Last diet', dietMessages.LAST_DIET);
    }
    const removed = await DietModel.deleteOne({_id: dietId, userId});
    const profile = await ProfileModel.findOne({userId}).lean();
    if (profile && profile.activeDietId === dietId) {
        const next = await DietModel.findOne({userId}).sort({createdAt: 1}).lean();
        await ProfileModel.updateOne({userId}, {$set: {activeDietId: next ? String(next._id) : null}});
    }
    return removed;
};
