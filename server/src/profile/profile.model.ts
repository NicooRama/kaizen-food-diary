import {Document, model, Schema} from 'mongoose';
import {Profile} from "./profile.interface";

export const ProfileSchema: Schema = new Schema(
    {
        /* Uno por usuario: el alta es un upsert sobre este campo. */
        userId: {type: String, required: true, unique: true, index: true},
        startWeight: {type: Number, default: null},
        targetWeight: {type: Number, default: null},
        activeDietId: {type: String, default: null},
    },
    {timestamps: true}
);

export const ProfileModel = model<Profile & Document>('Profile', ProfileSchema, 'profiles');
