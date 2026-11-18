import express, {Router} from 'express';
import compression from "compression";
import bodyParser from "body-parser";
import {apiRateLimit, bodyParserErrorMiddleware, corsMiddleware, helmetMiddleware, paidApiRateLimit} from "./core/security";
import * as path from "path";
import * as fs from "fs";
import {
    auth0ErrorMiddleware,
    createErrorHandlerMiddleware,
    logId,
    Result,
    uncaughtExceptionHandler
} from "@consus/node-core";
import {config} from "./core/config";
import {logger} from "./core/logger";
import {connectToMongo} from "./core/mongo";
import {createDiarioErrorHandler} from "./core/error.middleware";
import {foodRouter} from "./foods/food.router";
import {dishRouter} from "./dishes/dish.router";
import {dietRouter} from "./diets/diet.router";
import {entryRouter} from "./entries/entry.router";
import {eventRouter} from "./events/event.router";
import {dayRouter} from "./days/day.router";
import {diaryRouter} from "./diary/diary.router";
import {profileRouter} from "./profile/profile.router";
import {seedRouter} from "./seed/seed.router";
import {vegetableRouter} from "./vegetables/vegetable.router";
import {utensilRouter} from "./utensils/utensil.router";
import {seedVegetables} from "./vegetables/vegetable.seed";

export const app = express();

const clientPath = path.join(__dirname, '../../client/dist');

/* En producción hay un proxy adelante (nginx, y la red de Docker): se le cree el
   X-Forwarded-For solo a ese, así el rate limit ve la IP real y no se puede falsear. */
app.set('trust proxy', 'loopback, uniquelocal');

app.use(logId);
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(compression());
app.use(bodyParser.urlencoded({extended: false, limit: '1mb'}));
/* Las fotos viajan como data URL: un plato con foto pesa unas decenas de KB. */
app.use(bodyParser.json({limit: '5mb'}));

/* Todo vive bajo `config.basePath`: la API en `<base>/api` y el cliente en `<base>/`. */
const api = Router();
api.use(apiRateLimit);
/* OpenAI y SerpApi cobran por pedido. */
api.use(['/foods/photos', '/foods/macros', '/foods/photo-ai', '/dishes/photo-ai'], paidApiRateLimit);
api.use('/foods', foodRouter);
api.use('/dishes', dishRouter);
api.use('/diets', dietRouter);
api.use('/entries', entryRouter);
api.use('/events', eventRouter);
api.use('/days', dayRouter);
api.use('/diary', diaryRouter);
api.use('/profile', profileRouter);
api.use('/seed', seedRouter);
api.use('/vegetables', vegetableRouter);
api.use('/utensils', utensilRouter);
api.get("/health", (_, res) => {
    res.json({status: "UP"})
});
app.use(`${config.basePath}/api`, api);

/* En producción el server también sirve el cliente compilado. Cualquier ruta bajo
   el prefijo que no sea de la API devuelve el index y la resuelve el router del cliente. */
if (fs.existsSync(clientPath)) {
    app.get('/', (_, res) => res.redirect(`${config.basePath}/`));
    app.use(config.basePath, express.static(clientPath));
    app.get(new RegExp(`^${config.basePath}(?!/api/)(/.*)?$`), (_, res) => res.sendFile(path.join(clientPath, 'index.html')));
}

app.use(bodyParserErrorMiddleware);
app.use(auth0ErrorMiddleware);
app.use(createErrorHandlerMiddleware(logger));
app.use(createDiarioErrorHandler(logger));

if (config.env !== 'jest') {
    uncaughtExceptionHandler(logger);
    connectToMongo().then(connection => connection && seedVegetables())
        .catch(error => logger.error('No se pudieron cargar las verduras iniciales', {error}));
    app.listen(config.port, () => {
        logger.info(`App listening in port: ${config.port}`, {
            action: 'SERVER_START',
            result: Result.SUCCESS,
            params: {mode: config.env}
        });
    });
}
