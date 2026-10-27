import {constants} from "http2";
import {ApiError} from "@consus/node-core";
import {ProfileModel} from "./profile.model";
import {Profile} from "./profile.interface";
import {DietModel} from "../diets/diet.model";
import {profileMessages} from "./profile.messages";

const PROJECTION = '-_id -__v -createdAt -updatedAt';

const emptyProfile = (userId: string): Profile => ({userId, startWeight: null, targetWeight: null, activeDietId: null});

export const ProfileService = {
    /* Quien nunca guardó nada recibe un perfil vacío y no un 404: para el
       cliente "todavía no hay perfil" y "perfil sin datos" son lo mismo. */
    find: async (userId: string): Promise<Profile> => {
        const profile = await ProfileModel.findOne({userId}).select(PROJECTION).lean();
        return (profile as Profile) || emptyProfile(userId);
    },

    save: async (userId: string, changes: Partial<Profile>): Promise<Profile> => {
        if (changes.activeDietId && !(await DietModel.exists({_id: changes.activeDietId, userId}))) {
            throw new ApiError(constants.HTTP_STATUS_BAD_REQUEST, 'Diet not found', profileMessages.DIET_NOT_FOUND);
        }
        const saved = await ProfileModel.findOneAndUpdate(
            {userId},
            {$set: {...changes, userId}},
            {new: true, upsert: true}
        ).select(PROJECTION).lean();
        return saved as Profile;
    },
};
