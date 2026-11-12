import {ApiController, apiLogging} from "@consus/node-core";
import {UtensilModel} from "./utensil.model";
import {utensilMessages} from "./utensil.messages";
import {logger} from "../core/logger";
import {listOfUser} from "../shared/owner.middlewares";

export const utensilController: any = ApiController(UtensilModel, {
    created: utensilMessages.SAVE_SUCCESSFULLY,
    updated: utensilMessages.UPDATED_SUCCESSFULLY,
    removed: utensilMessages.REMOVED_SUCCESSFULLY,
    notFound: utensilMessages.NOT_FOUND,
}, apiLogging(logger, 'Utensil'));

utensilController.allOfUser = listOfUser(UtensilModel, {type: 1, name: 1});
