import mongoose from 'mongoose';
import {config} from "./config";
import {logger} from "./logger";
import {Result} from "@consus/node-core";

const START_DB_ACTION = 'START_DB';

export const connectToMongo = async (uri = config.mongoUri) => {
    logger.info('Starting database connection...', {action: START_DB_ACTION, result: Result.IN_PROGRESS});
    let connection;
    try {
        connection = await mongoose.connect(uri, {});
    } catch (error) {
        logger.error('Error ocurred on mongo connection', {error});
        return;
    }
    logger.info('Database connection started...', {action: START_DB_ACTION, result: Result.SUCCESS});
    return connection;
}
