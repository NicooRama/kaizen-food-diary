import {LoggedRequest, success, UserRequest} from "@consus/node-core";
import {NextFunction, Response} from "express";
import {ProfileService} from "./profile.service";
import {profileMessages} from "./profile.messages";

const find = async (req: LoggedRequest & UserRequest, res: Response, next: NextFunction) => {
    try {
        res.json(await ProfileService.find(req.user._id));
    } catch (error) {
        next(error);
    }
};

const save = async (req: LoggedRequest & UserRequest, res: Response, next: NextFunction) => {
    try {
        res.json(success(profileMessages.UPDATED_SUCCESSFULLY, await ProfileService.save(req.user._id, req.body)));
    } catch (error) {
        next(error);
    }
};

export const profileController = {find, save};
