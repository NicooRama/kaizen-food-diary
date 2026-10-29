import {NextFunction, Request, Response} from "express";
import {ApiController, apiLogging} from "@consus/node-core";
import {VegetableModel} from "./vegetable.model";
import {vegetableMessages} from "./vegetable.messages";
import {logger} from "../core/logger";

export const vegetableController: any = ApiController(VegetableModel, {
    created: vegetableMessages.SAVE_SUCCESSFULLY,
    manyCreated: vegetableMessages.MANY_SAVED_SUCCESSFULLY,
    updated: vegetableMessages.UPDATED_SUCCESSFULLY,
    removed: vegetableMessages.REMOVED_SUCCESSFULLY,
    notFound: vegetableMessages.NOT_FOUND,
}, apiLogging(logger, 'Vegetable'));

vegetableController.all = async (_: Request, res: Response, next: NextFunction) => {
    try {
        res.json(await VegetableModel.find().sort({name: 1}).lean());
    } catch (error) {
        next(error);
    }
};
