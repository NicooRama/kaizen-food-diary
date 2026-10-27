import {NextFunction, Response, Router} from "express";
import {success, UserRequest} from "@consus/node-core";
import {addUserMiddlewares} from "../user/user.middlewares";
import {loadSamplePlan, seedMessages} from "./seed.service";

export const seedRouter = Router();

addUserMiddlewares(seedRouter);

seedRouter.post('/sample-plan', async (req: UserRequest, res: Response, next: NextFunction) => {
    try {
        res.json(success(seedMessages.LOADED, await loadSamplePlan(req.user._id)));
    } catch (error) {
        next(error);
    }
});
