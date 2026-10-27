import {ApiController, apiLogging, LoggedRequest, MongoRequest, success, UserRequest} from "@consus/node-core";
import {NextFunction, Response} from "express";
import {DietModel} from "./diet.model";
import {dietMessages} from "./diet.messages";
import {logger} from "../core/logger";
import {listOfUser} from "../shared/owner.middlewares";
import {removeDiet} from "./diet.service";

const logging = apiLogging(logger, 'Diet');

export const dietController: any = ApiController(DietModel, {
    created: dietMessages.SAVE_SUCCESSFULLY,
    updated: dietMessages.UPDATED_SUCCESSFULLY,
    removed: dietMessages.REMOVED_SUCCESSFULLY,
    notFound: dietMessages.NOT_FOUND,
}, logging);

dietController.allOfUser = listOfUser(DietModel);

dietController.remove = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction) => {
    logging.remove.start(req);
    let removed;
    try {
        removed = await removeDiet(req.user._id, req.params.id);
    } catch (error) {
        logging.remove.error(req, error);
        return next(error);
    }
    logging.remove.finish(req);
    res.json(success(dietMessages.REMOVED_SUCCESSFULLY, removed));
};
