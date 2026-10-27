import {ApiController, apiLogging, LoggedRequest, MongoRequest, success, UserRequest} from "@consus/node-core";
import {NextFunction, Response} from "express";
import {EntryModel} from "./entry.model";
import {entryMessages} from "./entry.messages";
import {logger} from "../core/logger";
import {EntryService} from "./entry.service";

const logging = apiLogging(logger, 'Entry');

export const entryController: any = ApiController(EntryModel, {
    removed: entryMessages.REMOVED_SUCCESSFULLY,
    notFound: entryMessages.NOT_FOUND,
}, logging);

entryController.create = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction) => {
    logging.create.start(req);
    let created;
    try {
        created = await EntryService.create(req.user._id, req.body);
    } catch (error) {
        logging.create.error(req, error);
        return next(error);
    }
    logging.create.finish(req);
    res.json(success(entryMessages.SAVE_SUCCESSFULLY, created));
};

entryController.update = async (req: LoggedRequest & MongoRequest & UserRequest, res: Response, next: NextFunction) => {
    logging.update.start(req);
    let updated;
    try {
        updated = await EntryService.update(req.user._id, req.params.id, req.body);
    } catch (error) {
        logging.update.error(req, error);
        return next(error);
    }
    logging.update.finish(req);
    res.json(success(entryMessages.UPDATED_SUCCESSFULLY, updated));
};
