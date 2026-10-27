import {ApiController, apiLogging, LoggedRequest, MongoRequest, success, UserRequest} from "@consus/node-core";
import {NextFunction, Response} from "express";
import {DishModel} from "./dish.model";
import {dishMessages} from "./dish.messages";
import {logger} from "../core/logger";
import {listOfUser} from "../shared/owner.middlewares";
import {removeDish} from "./dish.service";

const logging = apiLogging(logger, 'Dish');

export const dishController: any = ApiController(DishModel, {
    created: dishMessages.SAVE_SUCCESSFULLY,
    updated: dishMessages.UPDATED_SUCCESSFULLY,
    removed: dishMessages.REMOVED_SUCCESSFULLY,
    notFound: dishMessages.NOT_FOUND,
}, logging);

dishController.allOfUser = listOfUser(DishModel, {occ: 1, code: 1});

dishController.remove = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction) => {
    logging.remove.start(req);
    let removed;
    try {
        removed = await removeDish(req.user._id, req.params.id);
    } catch (error) {
        logging.remove.error(req, error);
        return next(error);
    }
    logging.remove.finish(req);
    res.json(success(dishMessages.REMOVED_SUCCESSFULLY, removed));
};
