import {ApiController, apiLogging} from "@consus/node-core";
import {FoodModel} from "./food.model";
import {foodMessages} from "./food.messages";
import {logger} from "../core/logger";
import {listOfUser} from "../shared/owner.middlewares";

export const foodController: any = ApiController(FoodModel, {
    created: foodMessages.SAVE_SUCCESSFULLY,
    manyCreated: foodMessages.MANY_SAVED_SUCCESSFULLY,
    updated: foodMessages.UPDATED_SUCCESSFULLY,
    removed: foodMessages.REMOVED_SUCCESSFULLY,
    notFound: foodMessages.NOT_FOUND,
}, apiLogging(logger, 'Food'));

foodController.allOfUser = listOfUser(FoodModel, {name: 1});
